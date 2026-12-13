import { GoogleGenAI, Type } from '@google/genai';
import Project from '../models/Project.js';
import Task, { TASK_PRIORITIES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { getAuthorizedProject } from './projectService.js';
import { createTask } from './taskService.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
];
const GEMINI_TIMEOUT_MS = 20000;
const MAX_GENERATED_SUBTASKS = 10;
const MAX_PLAN_TASKS = 30;

const BREAKDOWN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence overview of the implementation plan.',
    },
    subtasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Short, actionable task title under 120 characters.',
          },
          description: {
            type: Type.STRING,
            description: 'Clear step-by-step details for completing the subtask.',
          },
          priority: {
            type: Type.STRING,
            enum: TASK_PRIORITIES,
          },
          estimatedHours: {
            type: Type.NUMBER,
            description: 'Estimated effort in hours (non-negative number).',
          },
          sequence: {
            type: Type.INTEGER,
            description: 'Execution order starting at 1.',
          },
        },
        required: ['title', 'description', 'priority', 'estimatedHours', 'sequence'],
      },
    },
  },
  required: ['summary', 'subtasks'],
};

const PRIORITY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    suggestedPriority: {
      type: Type.STRING,
      enum: TASK_PRIORITIES,
    },
    explanation: {
      type: Type.STRING,
      description: 'Brief 1-2 sentence rationale for the recommended priority.',
    },
    recommendedAction: {
      type: Type.STRING,
      description: 'Concrete next action the user should take.',
    },
  },
  required: ['suggestedPriority', 'explanation', 'recommendedAction'],
};

const DAILY_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Brief summary of today’s recommended focus.',
    },
    recommendedSchedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          taskId: { type: Type.STRING },
          suggestedHours: { type: Type.NUMBER },
          reason: { type: Type.STRING },
          order: { type: Type.INTEGER },
        },
        required: ['taskId', 'suggestedHours', 'reason', 'order'],
      },
    },
    unscheduledTasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          taskId: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ['taskId', 'reason'],
      },
    },
  },
  required: ['summary', 'recommendedSchedule', 'unscheduledTasks'],
};

const mapGeminiError = (error) => {
  if (error instanceof ApiError) {
    return error;
  }

  const status = error?.status ?? error?.statusCode;
  const message = String(error?.message || '');
  const lower = message.toLowerCase();

  if (
    error?.name === 'AbortError' ||
    lower.includes('timeout') ||
    lower.includes('aborted')
  ) {
    return new ApiError(504, 'AI request timed out. Please try again.');
  }

  if (
    status === 429 ||
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted')
  ) {
    return new ApiError(
      429,
      'Gemini AI rate limit or quota exceeded. Please wait a moment and try again.'
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied')
  ) {
    return new ApiError(
      502,
      'Gemini AI authentication failed. Verify GEMINI_API_KEY in server configuration.'
    );
  }

  if (status === 404 || lower.includes('not_found')) {
    return new ApiError(
      502,
      'Configured Gemini AI model is unavailable. Set GEMINI_MODEL to a supported model.'
    );
  }

  if (
    status === 503 ||
    lower.includes('unavailable') ||
    lower.includes('high demand')
  ) {
    return new ApiError(
      503,
      'Gemini AI service is temporarily experiencing high demand. Please try again in a moment.'
    );
  }

  if (
    lower.includes('enotfound') ||
    lower.includes('econnrefused') ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return new ApiError(
      503,
      'Unable to reach Gemini AI service due to a network error. Please try again.'
    );
  }

  return new ApiError(
    502,
    'Unable to generate AI response right now. Please try again.'
  );
};

const parseJsonSafely = (rawText) => {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'AI returned an empty response.');
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new ApiError(502, 'AI returned an invalid structured response.');
  }
};

/**
 * Calls the official Google Gen AI SDK with structured JSON output and timeout protection.
 */
export const callGeminiStructured = async (
  { prompt, systemInstruction, responseSchema, timeoutMs = GEMINI_TIMEOUT_MS },
  { client } = {}
) => {
  let aiClient = client;

  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new ApiError(
        503,
        'Gemini AI service is not configured. Add GEMINI_API_KEY to server/.env to enable AI features.'
      );
    }
    aiClient = new GoogleGenAI({ apiKey });
  }

  const candidateModels = client
    ? ['injected-test-model']
    : process.env.GEMINI_MODEL?.trim()
      ? [process.env.GEMINI_MODEL.trim()]
      : DEFAULT_MODELS;

  let lastError = null;

  for (let index = 0; index < candidateModels.length; index += 1) {
    const model = candidateModels[index];
    const maxAttempts = !client && index === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await aiClient.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
            temperature: 0.2,
            abortSignal: controller.signal,
            httpOptions: { timeout: timeoutMs },
          },
        });

        return parseJsonSafely(response?.text);
      } catch (error) {
        lastError = error;
        const status = error?.status ?? error?.statusCode;

        if (status === 503 && attempt < maxAttempts) {
          await sleep(1200);
          continue;
        }

        const canFallback =
          !client &&
          index < candidateModels.length - 1 &&
          (status === 503 || status === 429 || status === 404 || error?.name === 'AbortError');

        if (!canFallback) {
          throw mapGeminiError(error);
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }
  }

  throw mapGeminiError(lastError);
};

const sanitizeBreakdownOutput = (raw, maxSubtasks) => {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.subtasks)) {
    throw new ApiError(502, 'AI returned an invalid task breakdown structure.');
  }

  const summary =
    typeof raw.summary === 'string' && raw.summary.trim()
      ? raw.summary.trim().slice(0, 600)
      : 'Actionable step-by-step plan generated for your task.';

  const limit = Math.min(maxSubtasks || 6, MAX_GENERATED_SUBTASKS);
  const validatedSubtasks = raw.subtasks
    .slice(0, limit)
    .map((item, idx) => {
      if (!item || typeof item !== 'object') {
        return null;
      }

      const title =
        typeof item.title === 'string' ? item.title.trim().slice(0, 200) : '';
      if (!title) {
        return null;
      }

      const description =
        typeof item.description === 'string'
          ? item.description.trim().slice(0, 2000)
          : '';

      const priority = TASK_PRIORITIES.includes(item.priority)
        ? item.priority
        : 'medium';

      const numericHours = Number(item.estimatedHours);
      const estimatedHours =
        Number.isFinite(numericHours) && numericHours >= 0
          ? Math.min(Math.round(numericHours * 10) / 10, 200)
          : 1;

      const numericSeq = Number.parseInt(item.sequence, 10);
      const sequence =
        Number.isInteger(numericSeq) && numericSeq > 0 ? numericSeq : idx + 1;

      return {
        title,
        description,
        priority,
        estimatedHours,
        sequence,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.sequence - b.sequence)
    .map((item, index) => ({
      ...item,
      sequence: index + 1,
    }));

  if (validatedSubtasks.length === 0) {
    throw new ApiError(502, 'AI could not produce valid subtasks for this input.');
  }

  return { summary, subtasks: validatedSubtasks };
};

export const generateTaskBreakdown = async (
  { task, deadline = null, complexity = 'medium', maxSubtasks = 6 },
  deps
) => {
  const promptLines = [
    `Break down the following goal into ${maxSubtasks} concrete, sequential subtasks.`,
    `Goal: ${task}`,
    `Complexity level: ${complexity}`,
    deadline ? `Target deadline: ${new Date(deadline).toISOString().slice(0, 10)}` : 'Target deadline: Not specified',
    'Each subtask must have a clear title, concise description, realistic estimatedHours, priority (low|medium|high|urgent), and 1-based sequence number.',
  ];

  const raw = await callGeminiStructured(
    {
      prompt: promptLines.join('\n'),
      systemInstruction:
        'You are a senior technical project planner. Return strictly valid JSON matching the requested schema. Do not include code or markdown.',
      responseSchema: BREAKDOWN_SCHEMA,
    },
    deps
  );

  const sanitized = sanitizeBreakdownOutput(raw, maxSubtasks);

  return {
    task,
    deadline,
    complexity,
    summary: sanitized.summary,
    subtasks: sanitized.subtasks,
  };
};

const sanitizePriorityOutput = (raw) => {
  if (!raw || typeof raw !== 'object') {
    throw new ApiError(502, 'AI returned an invalid priority recommendation.');
  }

  const suggestedPriority = TASK_PRIORITIES.includes(raw.suggestedPriority)
    ? raw.suggestedPriority
    : null;
  const explanation =
    typeof raw.explanation === 'string' ? raw.explanation.trim().slice(0, 500) : '';
  const recommendedAction =
    typeof raw.recommendedAction === 'string'
      ? raw.recommendedAction.trim().slice(0, 400)
      : '';

  if (!suggestedPriority || !explanation || !recommendedAction) {
    throw new ApiError(502, 'AI returned incomplete priority recommendation fields.');
  }

  return {
    suggestedPriority,
    explanation,
    recommendedAction,
  };
};

export const recommendTaskPriority = async (
  { title, description = '', deadline = null, importance = 'medium', estimatedHours = 0 },
  deps
) => {
  const today = new Date().toISOString().slice(0, 10);
  const promptLines = [
    `Evaluate the priority of this task as of ${today}:`,
    `Title: ${title}`,
    description ? `Description: ${description}` : 'Description: None provided',
    deadline ? `Deadline: ${new Date(deadline).toISOString().slice(0, 10)}` : 'Deadline: Not specified',
    `Reported importance: ${importance}`,
    `Estimated effort (hours): ${estimatedHours}`,
    'Recommend one priority (low, medium, high, or urgent), a short explanation, and a concrete recommended action.',
  ];

  const raw = await callGeminiStructured(
    {
      prompt: promptLines.join('\n'),
      systemInstruction:
        'You are a productivity advisor. Provide realistic priority recommendations in strict JSON.',
      responseSchema: PRIORITY_SCHEMA,
    },
    deps
  );

  return sanitizePriorityOutput(raw);
};

export const generateDailyPlan = async (
  userId,
  { availableHours = 6, focusGoal = '' },
  deps
) => {
  const accessibleProjectIds = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).distinct('_id');

  const pendingTasks = await Task.find({
    project: { $in: accessibleProjectIds },
    status: { $in: ['todo', 'in-progress'] },
    $or: [{ assignedTo: userId }, { assignedTo: null }],
  })
    .select('title priority status dueDate estimatedHours project')
    .populate('project', 'name')
    .sort({ dueDate: 1, createdAt: -1 })
    .limit(MAX_PLAN_TASKS);

  if (pendingTasks.length === 0) {
    return {
      availableHours,
      totalAllocatedHours: 0,
      summary: 'You have no pending tasks to schedule today.',
      recommendedSchedule: [],
      unscheduledTasks: [],
    };
  }

  // Only pass minimal scheduling metadata to Gemini—never private project details or user PII
  const minimalTasksPayload = pendingTasks.map((t) => ({
    taskId: t._id.toString(),
    title: t.title,
    priority: t.priority,
    status: t.status,
    dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : null,
    estimatedHours: t.estimatedHours || 1,
  }));

  const today = new Date().toISOString().slice(0, 10);
  const promptLines = [
    `Today's date: ${today}`,
    `Available work hours today: ${availableHours}`,
    focusGoal ? `User focus goal: ${focusGoal}` : '',
    'Schedule the highest-impact pending tasks within availableHours without exceeding availableHours.',
    'Only reference taskId values from the provided list. Put tasks that do not fit into unscheduledTasks.',
    `Pending tasks JSON: ${JSON.stringify(minimalTasksPayload)}`,
  ].filter(Boolean);

  const raw = await callGeminiStructured(
    {
      prompt: promptLines.join('\n'),
      systemInstruction:
        'You are a daily work planner. Never invent taskId values. Strictly respect availableHours.',
      responseSchema: DAILY_PLAN_SCHEMA,
    },
    deps
  );

  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.recommendedSchedule)) {
    throw new ApiError(502, 'AI returned an invalid daily plan structure.');
  }

  // Ground AI output strictly against actual MongoDB records
  const taskMap = new Map(pendingTasks.map((t) => [t._id.toString(), t]));
  const seenIds = new Set();
  const recommendedSchedule = [];
  const unscheduledTasks = [];
  let totalAllocatedHours = 0;

  const sortedSchedule = [...raw.recommendedSchedule].sort(
    (a, b) => (Number(a?.order) || 999) - (Number(b?.order) || 999)
  );

  for (const item of sortedSchedule) {
    const taskId = typeof item?.taskId === 'string' ? item.taskId.trim() : '';
    const realTask = taskMap.get(taskId);
    if (!realTask || seenIds.has(taskId)) {
      continue;
    }

    seenIds.add(taskId);
    const rawHours = Number(item.suggestedHours);
    const fallbackHours = realTask.estimatedHours > 0 ? realTask.estimatedHours : 1;
    const candidateHours =
      Number.isFinite(rawHours) && rawHours > 0
        ? Math.round(rawHours * 10) / 10
        : fallbackHours;

    if (totalAllocatedHours + candidateHours <= availableHours + 0.01) {
      totalAllocatedHours = Math.round((totalAllocatedHours + candidateHours) * 10) / 10;
      recommendedSchedule.push({
        taskId,
        title: realTask.title,
        priority: realTask.priority,
        status: realTask.status,
        dueDate: realTask.dueDate,
        projectName: realTask.project?.name || '',
        suggestedHours: candidateHours,
        order: recommendedSchedule.length + 1,
        reason:
          typeof item.reason === 'string' && item.reason.trim()
            ? item.reason.trim().slice(0, 300)
            : 'Prioritized based on deadline and urgency.',
      });
    } else {
      unscheduledTasks.push({
        taskId,
        title: realTask.title,
        priority: realTask.priority,
        dueDate: realTask.dueDate,
        projectName: realTask.project?.name || '',
        reason: 'Insufficient remaining hours in today’s available schedule.',
      });
    }
  }

  if (Array.isArray(raw.unscheduledTasks)) {
    for (const item of raw.unscheduledTasks) {
      const taskId = typeof item?.taskId === 'string' ? item.taskId.trim() : '';
      const realTask = taskMap.get(taskId);
      if (!realTask || seenIds.has(taskId)) {
        continue;
      }
      seenIds.add(taskId);
      unscheduledTasks.push({
        taskId,
        title: realTask.title,
        priority: realTask.priority,
        dueDate: realTask.dueDate,
        projectName: realTask.project?.name || '',
        reason:
          typeof item.reason === 'string' && item.reason.trim()
            ? item.reason.trim().slice(0, 300)
            : 'Deferred due to capacity limits.',
      });
    }
  }

  // Ensure any real pending task omitted by AI appears cleanly in unscheduledTasks
  for (const realTask of pendingTasks) {
    const taskId = realTask._id.toString();
    if (!seenIds.has(taskId)) {
      unscheduledTasks.push({
        taskId,
        title: realTask.title,
        priority: realTask.priority,
        dueDate: realTask.dueDate,
        projectName: realTask.project?.name || '',
        reason: 'Not included in today’s time budget.',
      });
    }
  }

  const summary =
    typeof raw.summary === 'string' && raw.summary.trim()
      ? raw.summary.trim().slice(0, 600)
      : `Scheduled ${recommendedSchedule.length} tasks for ${totalAllocatedHours}h out of ${availableHours}h available.`;

  return {
    availableHours,
    totalAllocatedHours,
    summary,
    recommendedSchedule,
    unscheduledTasks,
  };
};

/**
 * Persists approved AI-generated subtasks into a project using existing taskService.createTask
 * while enforcing project permissions and preventing duplicate task titles.
 */
export const saveGeneratedTasksToProject = async (
  userId,
  { projectId, tasks, dueDate = null }
) => {
  await getAuthorizedProject(projectId, userId);

  const existingTitles = new Set(
    (await Task.find({ project: projectId }).select('title')).map((t) =>
      t.title.trim().toLowerCase()
    )
  );

  const seenBatchTitles = new Set();
  const createdTasks = [];
  const skippedTitles = [];

  for (const item of tasks) {
    const normalizedTitle = item.title.trim().toLowerCase();
    if (existingTitles.has(normalizedTitle) || seenBatchTitles.has(normalizedTitle)) {
      skippedTitles.push(item.title);
      continue;
    }

    seenBatchTitles.add(normalizedTitle);
    const created = await createTask(userId, {
      title: item.title,
      description: item.description || '',
      project: projectId,
      priority: item.priority || 'medium',
      status: 'todo',
      dueDate: item.dueDate ?? dueDate ?? null,
      estimatedHours: item.estimatedHours ?? 0,
      tags: ['ai-planned'],
    });
    createdTasks.push(created);
  }

  if (createdTasks.length === 0 && skippedTitles.length > 0) {
    throw new ApiError(
      409,
      'All selected tasks already exist in this project (duplicate submission prevented).'
    );
  }

  return {
    createdTasks,
    skippedCount: skippedTitles.length,
    skippedTitles,
  };
};
