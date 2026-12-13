import { TASK_PRIORITIES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/validation.js';

const COMPLEXITY_LEVELS = ['low', 'medium', 'high'];
const IMPORTANCE_LEVELS = ['low', 'medium', 'high', 'critical'];

const parseOptionalDate = (value, fieldName, errors) => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    errors.push(`${fieldName} must be a valid date.`);
    return null;
  }
  return parsed;
};

export const validateBreakdownRequest = (req, res, next) => {
  const { task, deadline, complexity, maxSubtasks } = req.body || {};
  const errors = [];

  const trimmedTask = typeof task === 'string' ? task.trim() : '';
  if (!trimmedTask) {
    errors.push('Task description is required.');
  } else if (trimmedTask.length < 3 || trimmedTask.length > 1000) {
    errors.push('Task description must be between 3 and 1000 characters.');
  }

  const normalizedComplexity =
    complexity !== undefined ? String(complexity).trim().toLowerCase() : 'medium';
  if (!COMPLEXITY_LEVELS.includes(normalizedComplexity)) {
    errors.push('Complexity must be low, medium, or high.');
  }

  const parsedDeadline = parseOptionalDate(deadline, 'deadline', errors);

  let parsedMax = 6;
  if (maxSubtasks !== undefined) {
    const n = Number.parseInt(maxSubtasks, 10);
    if (!Number.isInteger(n) || n < 2 || n > 10) {
      errors.push('maxSubtasks must be an integer between 2 and 10.');
    } else {
      parsedMax = n;
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = {
    task: trimmedTask,
    deadline: parsedDeadline,
    complexity: normalizedComplexity,
    maxSubtasks: parsedMax,
  };
  next();
};

export const validatePriorityRequest = (req, res, next) => {
  const { title, description, deadline, importance, estimatedHours } = req.body || {};
  const errors = [];

  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) {
    errors.push('Task title is required.');
  } else if (trimmedTitle.length < 2 || trimmedTitle.length > 200) {
    errors.push('Task title must be between 2 and 200 characters.');
  }

  let cleanDescription = '';
  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string.');
    } else if (description.trim().length > 5000) {
      errors.push('Description cannot exceed 5000 characters.');
    } else {
      cleanDescription = description.trim();
    }
  }

  const parsedDeadline = parseOptionalDate(deadline, 'deadline', errors);

  const normalizedImportance =
    importance !== undefined ? String(importance).trim().toLowerCase() : 'medium';
  if (!IMPORTANCE_LEVELS.includes(normalizedImportance)) {
    errors.push('Importance must be low, medium, high, or critical.');
  }

  let parsedHours = 0;
  if (estimatedHours !== undefined && estimatedHours !== '') {
    const num = Number(estimatedHours);
    if (!Number.isFinite(num) || num < 0 || num > 500) {
      errors.push('estimatedHours must be a number between 0 and 500.');
    } else {
      parsedHours = num;
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = {
    title: trimmedTitle,
    description: cleanDescription,
    deadline: parsedDeadline,
    importance: normalizedImportance,
    estimatedHours: parsedHours,
  };
  next();
};

export const validateDailyPlanRequest = (req, res, next) => {
  const { availableHours, focusGoal } = req.body || {};
  const errors = [];

  let parsedHours = 6;
  if (availableHours !== undefined && availableHours !== '') {
    const num = Number(availableHours);
    if (!Number.isFinite(num) || num <= 0 || num > 24) {
      errors.push('availableHours must be a number between 0.5 and 24.');
    } else {
      parsedHours = Math.round(num * 10) / 10;
    }
  }

  let cleanGoal = '';
  if (focusGoal !== undefined) {
    if (typeof focusGoal !== 'string') {
      errors.push('focusGoal must be a string.');
    } else if (focusGoal.trim().length > 300) {
      errors.push('focusGoal cannot exceed 300 characters.');
    } else {
      cleanGoal = focusGoal.trim();
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = {
    availableHours: parsedHours,
    focusGoal: cleanGoal,
  };
  next();
};

export const validateSaveTasksRequest = (req, res, next) => {
  const { projectId, tasks, dueDate } = req.body || {};
  const errors = [];

  if (!projectId || !isValidObjectId(projectId)) {
    errors.push('A valid projectId is required.');
  }

  const parsedDueDate = parseOptionalDate(dueDate, 'dueDate', errors);

  if (!Array.isArray(tasks) || tasks.length === 0) {
    errors.push('Provide at least one generated subtask to save.');
  } else if (tasks.length > 10) {
    errors.push('Cannot save more than 10 generated tasks at once.');
  }

  const sanitizedTasks = [];
  if (Array.isArray(tasks) && tasks.length <= 10) {
    for (const item of tasks) {
      if (!item || typeof item !== 'object') {
        errors.push('Each generated task must be an object.');
        break;
      }
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      if (!title || title.length > 200) {
        errors.push('Each task title must be 1 to 200 characters.');
        break;
      }
      const description =
        typeof item.description === 'string'
          ? item.description.trim().slice(0, 5000)
          : '';
      const priority = TASK_PRIORITIES.includes(item.priority)
        ? item.priority
        : 'medium';
      const numHours = Number(item.estimatedHours ?? 0);
      if (!Number.isFinite(numHours) || numHours < 0 || numHours > 500) {
        errors.push('Each task estimatedHours must be between 0 and 500.');
        break;
      }
      const itemDueDate =
        item.dueDate !== undefined
          ? parseOptionalDate(item.dueDate, 'task dueDate', errors)
          : undefined;

      sanitizedTasks.push({
        title,
        description,
        priority,
        estimatedHours: numHours,
        ...(itemDueDate !== undefined ? { dueDate: itemDueDate } : {}),
      });
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = {
    projectId,
    tasks: sanitizedTasks,
    dueDate: parsedDueDate,
  };
  next();
};
