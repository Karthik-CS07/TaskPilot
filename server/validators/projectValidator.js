import { PROJECT_STATUSES } from '../models/Project.js';
import ApiError from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/validation.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export const validateCreateProject = (req, res, next) => {
  const { name, description, status, startDate, deadline, members } = req.body || {};
  const errors = [];
  const payload = {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName) {
    errors.push('Project name is required.');
  } else if (trimmedName.length < 2 || trimmedName.length > 120) {
    errors.push('Project name must be between 2 and 120 characters.');
  } else {
    payload.name = trimmedName;
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string.');
    } else if (description.trim().length > 2000) {
      errors.push('Description cannot exceed 2000 characters.');
    } else {
      payload.description = description.trim();
    }
  }

  if (status !== undefined) {
    if (!PROJECT_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${PROJECT_STATUSES.join(', ')}.`);
    } else {
      payload.status = status;
    }
  }

  const parsedStart = parseOptionalDate(startDate, 'startDate', errors);
  const parsedDeadline = parseOptionalDate(deadline, 'deadline', errors);

  if (parsedStart !== undefined) payload.startDate = parsedStart;
  if (parsedDeadline !== undefined) payload.deadline = parsedDeadline;

  if (parsedStart && parsedDeadline && parsedDeadline < parsedStart) {
    errors.push('Deadline cannot be earlier than startDate.');
  }

  if (members !== undefined) {
    if (!Array.isArray(members)) {
      errors.push('Members must be an array of user IDs.');
    } else {
      const invalidMember = members.some((id) => !isValidObjectId(id));
      if (invalidMember) {
        errors.push('Each member must be a valid user ObjectId.');
      } else {
        payload.members = [...new Set(members)];
      }
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = payload;
  next();
};

export const validateUpdateProject = (req, res, next) => {
  const { name, description, status, startDate, deadline } = req.body || {};
  const errors = [];
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      errors.push('Project name cannot be empty.');
    } else if (name.trim().length < 2 || name.trim().length > 120) {
      errors.push('Project name must be between 2 and 120 characters.');
    } else {
      updates.name = name.trim();
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string.');
    } else if (description.trim().length > 2000) {
      errors.push('Description cannot exceed 2000 characters.');
    } else {
      updates.description = description.trim();
    }
  }

  if (status !== undefined) {
    if (!PROJECT_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${PROJECT_STATUSES.join(', ')}.`);
    } else {
      updates.status = status;
    }
  }

  const parsedStart = parseOptionalDate(startDate, 'startDate', errors);
  const parsedDeadline = parseOptionalDate(deadline, 'deadline', errors);

  if (parsedStart !== undefined) updates.startDate = parsedStart;
  if (parsedDeadline !== undefined) updates.deadline = parsedDeadline;

  if (parsedStart && parsedDeadline && parsedDeadline < parsedStart) {
    errors.push('Deadline cannot be earlier than startDate.');
  }

  if (errors.length === 0 && Object.keys(updates).length === 0) {
    errors.push('Provide at least one valid project field to update.');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], errors));
  }

  req.validatedBody = updates;
  next();
};

export const validateAddProjectMember = (req, res, next) => {
  const { userId, email } = req.body || {};

  if (!userId && !email) {
    return next(new ApiError(400, 'Provide userId or email to add a project member.'));
  }

  if (userId !== undefined) {
    if (!isValidObjectId(userId)) {
      return next(new ApiError(400, 'Invalid userId identifier.'));
    }
    req.validatedBody = { userId };
    return next();
  }

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return next(new ApiError(400, 'Please provide a valid email address.'));
  }

  req.validatedBody = { email: normalizedEmail };
  next();
};
