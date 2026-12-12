import Comment from '../models/Comment.js';
import Project from '../models/Project.js';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import {
  buildPaginationMeta,
  escapeRegex,
  isValidObjectId,
  parsePagination,
  SAFE_USER_FIELDS,
} from '../utils/validation.js';
import { recordActivity } from './activityService.js';
import { notifyUsers } from './notificationService.js';
import {
  getAuthorizedProject,
  isProjectAuthorized,
  isProjectOwner,
} from './projectService.js';

const populateTask = (query) =>
  query
    .populate('project', 'name status owner')
    .populate('createdBy', SAFE_USER_FIELDS)
    .populate('assignedTo', SAFE_USER_FIELDS);

const validateTaskAssignee = async (project, assignedTo) => {
  if (!assignedTo) {
    return null;
  }

  const userExists = await User.exists({ _id: assignedTo });
  if (!userExists) {
    throw new ApiError(404, 'Assigned user not found.');
  }

  if (!isProjectAuthorized(project, assignedTo)) {
    throw new ApiError(
      400,
      'Assigned user must be the project owner or a project member.'
    );
  }

  return assignedTo;
};

export const getAuthorizedTask = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  const project = await getAuthorizedProject(task.project, userId);
  return { task, project };
};

export const createTask = async (userId, payload) => {
  const project = await getAuthorizedProject(payload.project, userId);
  const validatedAssignee = await validateTaskAssignee(project, payload.assignedTo);
  const initialStatus = payload.status ?? 'todo';

  const task = await Task.create({
    title: payload.title,
    description: payload.description ?? '',
    project: project._id,
    createdBy: userId,
    assignedTo: validatedAssignee,
    priority: payload.priority ?? 'medium',
    status: initialStatus,
    dueDate: payload.dueDate ?? null,
    estimatedHours: payload.estimatedHours ?? 0,
    tags: payload.tags ?? [],
    subtasks: payload.subtasks ?? [],
    completedAt: initialStatus === 'completed' ? new Date() : null,
  });

  const sideEffects = [
    recordActivity({
      userId,
      projectId: project._id,
      taskId: task._id,
      action: 'task_created',
      details: { title: task.title, priority: task.priority, status: task.status },
    }),
  ];

  if (validatedAssignee) {
    sideEffects.push(
      recordActivity({
        userId,
        projectId: project._id,
        taskId: task._id,
        action: 'task_assigned',
        details: { assignedTo: validatedAssignee },
      }),
      notifyUsers({
        recipientIds: [validatedAssignee],
        actorId: userId,
        title: 'Task assigned to you',
        message: `You have been assigned to "${task.title}" in "${project.name}".`,
        type: 'task_assigned',
      })
    );
  }

  if (initialStatus === 'completed') {
    sideEffects.push(
      recordActivity({
        userId,
        projectId: project._id,
        taskId: task._id,
        action: 'task_completed',
        details: { title: task.title },
      })
    );
  }

  await Promise.all(sideEffects);
  return populateTask(Task.findById(task._id));
};

export const listTasks = async (userId, query = {}, explicitProjectId = null) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
  const filter = {};

  if (explicitProjectId) {
    await getAuthorizedProject(explicitProjectId, userId);
    filter.project = explicitProjectId;
  } else if (query.project) {
    if (!isValidObjectId(query.project)) {
      throw new ApiError(400, 'Invalid project query identifier.');
    }
    await getAuthorizedProject(query.project, userId);
    filter.project = query.project;
  } else {
    const accessibleProjectIds = await Project.find({
      $or: [{ owner: userId }, { members: userId }],
    }).distinct('_id');
    filter.project = { $in: accessibleProjectIds };
  }

  if (query.status) {
    if (!TASK_STATUSES.includes(query.status)) {
      throw new ApiError(400, `Status filter must be one of: ${TASK_STATUSES.join(', ')}.`);
    }
    filter.status = query.status;
  }

  if (query.priority) {
    if (!TASK_PRIORITIES.includes(query.priority)) {
      throw new ApiError(
        400,
        `Priority filter must be one of: ${TASK_PRIORITIES.join(', ')}.`
      );
    }
    filter.priority = query.priority;
  }

  if (query.assignedTo) {
    if (!isValidObjectId(query.assignedTo)) {
      throw new ApiError(400, 'Invalid assignedTo query identifier.');
    }
    filter.assignedTo = query.assignedTo;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    filter.title = { $regex: escapeRegex(query.search.trim()), $options: 'i' };
  }

  const allowedSortFields = ['dueDate', 'createdAt'];
  if (query.sortBy && !allowedSortFields.includes(query.sortBy)) {
    throw new ApiError(400, 'sortBy must be dueDate or createdAt.');
  }
  const sortField = query.sortBy || 'createdAt';

  if (query.order && query.order !== 'asc' && query.order !== 'desc') {
    throw new ApiError(400, 'order must be asc or desc.');
  }
  const defaultOrder = sortField === 'dueDate' ? 1 : -1;
  const sortOrder = query.order ? (query.order === 'asc' ? 1 : -1) : defaultOrder;

  const [tasks, total] = await Promise.all([
    populateTask(
      Task.find(filter)
        .sort({ [sortField]: sortOrder, _id: -1 })
        .skip(skip)
        .limit(limit)
    ),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getTaskById = async (taskId, userId) => {
  await getAuthorizedTask(taskId, userId);
  return populateTask(Task.findById(taskId));
};

export const updateTask = async (taskId, userId, updates) => {
  const { task, project } = await getAuthorizedTask(taskId, userId);

  const prevStatus = task.status;
  const prevAssignee = task.assignedTo ? task.assignedTo.toString() : null;
  const prevPriority = task.priority;

  if (updates.assignedTo !== undefined) {
    await validateTaskAssignee(project, updates.assignedTo);
  }

  Object.assign(task, updates);

  if (updates.status !== undefined) {
    if (updates.status === 'completed' && prevStatus !== 'completed') {
      task.completedAt = new Date();
    } else if (updates.status !== 'completed') {
      task.completedAt = null;
    }
  }

  await task.save();

  const nextAssignee = task.assignedTo ? task.assignedTo.toString() : null;
  const assigneeChanged =
    updates.assignedTo !== undefined && nextAssignee !== prevAssignee;
  const statusChanged = updates.status !== undefined && updates.status !== prevStatus;
  const priorityChanged =
    updates.priority !== undefined && updates.priority !== prevPriority;

  const sideEffects = [
    recordActivity({
      userId,
      projectId: project._id,
      taskId: task._id,
      action: 'task_updated',
      details: { updatedFields: Object.keys(updates) },
    }),
  ];

  if (assigneeChanged && nextAssignee) {
    sideEffects.push(
      recordActivity({
        userId,
        projectId: project._id,
        taskId: task._id,
        action: 'task_assigned',
        details: { assignedTo: nextAssignee },
      }),
      notifyUsers({
        recipientIds: [nextAssignee],
        actorId: userId,
        title: 'Task assigned to you',
        message: `You have been assigned to "${task.title}" in "${project.name}".`,
        type: 'task_assigned',
      })
    );
  }

  if (statusChanged) {
    sideEffects.push(
      recordActivity({
        userId,
        projectId: project._id,
        taskId: task._id,
        action: 'task_status_changed',
        details: { from: prevStatus, to: task.status },
      })
    );

    if (task.status === 'completed') {
      sideEffects.push(
        recordActivity({
          userId,
          projectId: project._id,
          taskId: task._id,
          action: 'task_completed',
          details: { title: task.title },
        })
      );
    }
  }

  if (priorityChanged) {
    sideEffects.push(
      recordActivity({
        userId,
        projectId: project._id,
        taskId: task._id,
        action: 'task_priority_changed',
        details: { from: prevPriority, to: task.priority },
      })
    );
  }

  // Notify task participants on updates (avoiding duplicate notification to newly assigned user)
  const updateRecipients = [task.createdBy, task.assignedTo].filter(
    (recipientId) =>
      recipientId && !(assigneeChanged && recipientId.toString() === nextAssignee)
  );

  if (updateRecipients.length > 0) {
    const updateMessage = statusChanged
      ? `Task "${task.title}" status changed to "${task.status}".`
      : `Task "${task.title}" was updated.`;

    sideEffects.push(
      notifyUsers({
        recipientIds: updateRecipients,
        actorId: userId,
        title: task.status === 'completed' ? 'Task completed' : 'Task updated',
        message: updateMessage,
        type: task.status === 'completed' ? 'task_completed' : 'task_updated',
      })
    );
  }

  await Promise.all(sideEffects);
  return populateTask(Task.findById(task._id));
};

export const deleteTask = async (taskId, userId) => {
  const { task, project } = await getAuthorizedTask(taskId, userId);

  const canDelete =
    isProjectOwner(project, userId) ||
    task.createdBy.toString() === userId.toString();

  if (!canDelete) {
    throw new ApiError(
      403,
      'Only the project owner or task creator can delete this task.'
    );
  }

  await Promise.all([
    Comment.deleteMany({ task: task._id }),
    task.deleteOne(),
  ]);

  return { taskId: task._id.toString() };
};
