import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/validation.js';

const parseOptionalDate = (value, fieldName, errors) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    errors.push(`${fieldName} must be a valid date.`);
    return undefined;
  }
  return parsed;
};

const parseTags = (tags, errors) => {
  if (tags === undefined) return undefined;
  if (!Array.isArray(tags)) {
    errors.push('Tags must be an array of strings.');
    return undefined;
  }

  const normalized = [];
  for (const tag of tags) {
    if (typeof tag !== 'string' || !tag.trim()) {
      errors.push('Each tag must be a non-empty string.');
      return undefined;
    }
    const trimmed = tag.trim();
    if (trimmed.length > 40) {
      errors.push('Each tag cannot exceed 40 characters.');
      return undefined;
    }
    if (!normalized.includes(trimmed)) {
      normalized.push(trimmed);
    }
  }
  return normalized;
};

const parseSubtasks = (subtasks, errors) => {
  if (subtasks === undefined) return undefined;
  if (!Array.isArray(subtasks)) {
    errors.push('Subtasks must be an array.');
    return undefined;
  }

  const normalized = [];
  for (const item of subtasks) {
    if (!item || typeof item !== 'object') {
      errors.push('Each subtask must be an object with a title.');
      return undefined;
    }
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    if (!title) {
      errors.push('Each subtask must include a non-empty title.');
      return undefined;
    }
    if (title.length > 200) {
      errors.push('Subtask title cannot exceed 200 characters.');
      return undefined;
    }
    if (item.completed !== undefined && typeof item.completed !== 'boolean') {
      errors.push('Subtask completed flag must be a boolean.');
      return undefined;
    }
    normalized.push({
      title,
      completed: Boolean(item.completed),
    });
  }
  return normalized;
};

export const validateCreateTask = (req, res, next) => {
  const {
    title,
    description,
    project,
    assignedTo,
    priority,
    status,
    dueDate,
    estimatedHours,
    tags,
    subtasks,
  } = req.body || {};
  const errors = [];
  const payload = {};

  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) {
    errors.push('Task title is required.');
  } else if (trimmedTitle.length > 200) {
    errors.push('Task title cannot exceed 200 characters.');
  } else {
    payload.title = trimmedTitle;
  }

  if (!project || !isValidObjectId(project)) {
    errors.push('A valid project ObjectId is required.');
  } else {
    payload.project = project;
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string.');
    } else if (description.trim().length > 5000) {
      errors.push('Description cannot exceed 5000 characters.');
    } else {
      payload.description = description.trim();
    }
  }

  if (assignedTo !== undefined) {
    if (assignedTo === null || assignedTo === '') {
      payload.assignedTo = null;
    } else if (!isValidObjectId(assignedTo)) {
      errors.push('assignedTo must be a valid user ObjectId.');
    } else {
      payload.assignedTo = assignedTo;
    }
  }

  if (priority !== undefined) {
    if (!TASK_PRIORITIES.includes(priority)) {
      errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`);
    } else {
      payload.priority = priority;
    }
  }

  if (status !== undefined) {
    if (!TASK_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${TASK_STATUSES.join(', ')}.`);
    } else {
      payload.status = status;
    }
  }

  const parsedDueDate = parseOptionalDate(dueDate, 'dueDate', errors);
  if (parsedDueDate !== undefined) payload.dueDate = parsedDueDate;

  if (estimatedHours !== undefined) {
    if (
      typeof estimatedHours !== 'number' ||
      Number.isNaN(estimatedHours) ||
      estimatedHours < 0
    ) {
      errors.push('estimatedHours must be a non-negative number.');
    } else {
      payload.estimatedHours = estimatedHours;
    }
  }

  const parsedTags = parseTags(tags, errors);
  if (parsedTags !== undefined) payload.tags = parsedTags;

  const parsedSubtasks = parseSubtasks(subtasks, errors);
  if (parsedSubtasks !== undefined) payload.subtasks = parsedSubtasks;

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = payload;
  next();
};

export const validateUpdateTask = (req, res, next) => {
  const {
    title,
    description,
    assignedTo,
    priority,
    status,
    dueDate,
    estimatedHours,
    tags,
    subtasks,
  } = req.body || {};
  const errors = [];
  const updates = {};

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      errors.push('Task title cannot be empty.');
    } else if (title.trim().length > 200) {
      errors.push('Task title cannot exceed 200 characters.');
    } else {
      updates.title = title.trim();
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string.');
    } else if (description.trim().length > 5000) {
      errors.push('Description cannot exceed 5000 characters.');
    } else {
      updates.description = description.trim();
    }
  }

  if (assignedTo !== undefined) {
    if (assignedTo === null || assignedTo === '') {
      updates.assignedTo = null;
    } else if (!isValidObjectId(assignedTo)) {
      errors.push('assignedTo must be a valid user ObjectId.');
    } else {
      updates.assignedTo = assignedTo;
    }
  }

  if (priority !== undefined) {
    if (!TASK_PRIORITIES.includes(priority)) {
      errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`);
    } else {
      updates.priority = priority;
    }
  }

  if (status !== undefined) {
    if (!TASK_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${TASK_STATUSES.join(', ')}.`);
    } else {
      updates.status = status;
    }
  }

  const parsedDueDate = parseOptionalDate(dueDate, 'dueDate', errors);
  if (parsedDueDate !== undefined) updates.dueDate = parsedDueDate;

  if (estimatedHours !== undefined) {
    if (
      typeof estimatedHours !== 'number' ||
      Number.isNaN(estimatedHours) ||
      estimatedHours < 0
    ) {
      errors.push('estimatedHours must be a non-negative number.');
    } else {
      updates.estimatedHours = estimatedHours;
    }
  }

  const parsedTags = parseTags(tags, errors);
  if (parsedTags !== undefined) updates.tags = parsedTags;

  const parsedSubtasks = parseSubtasks(subtasks, errors);
  if (parsedSubtasks !== undefined) updates.subtasks = parsedSubtasks;

  if (errors.length === 0 && Object.keys(updates).length === 0) {
    errors.push('Provide at least one valid task field to update.');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = updates;
  next();
};

export const validateTaskStatus = (req, res, next) => {
  const { status } = req.body || {};
  if (!status || !TASK_STATUSES.includes(status)) {
    return next(
      new ApiError(400, `Status must be one of: ${TASK_STATUSES.join(', ')}.`)
    );
  }
  req.validatedBody = { status };
  next();
};

export const validateTaskPriority = (req, res, next) => {
  const { priority } = req.body || {};
  if (!priority || !TASK_PRIORITIES.includes(priority)) {
    return next(
      new ApiError(400, `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`)
    );
  }
  req.validatedBody = { priority };
  next();
};
