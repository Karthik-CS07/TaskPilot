const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const sendValidationError = (res, errors) => {
  return res.status(400).json({
    status: 'error',
    message: errors[0],
    errors,
  });
};

/**
 * Validates registration input (name, email, password).
 */
export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  const errors = [];

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedName) {
    errors.push('Name is required.');
  } else if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.push('Name must be between 2 and 80 characters.');
  }

  if (!normalizedEmail) {
    errors.push('Email is required.');
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.push('Please provide a valid email address.');
  }

  if (!rawPassword) {
    errors.push('Password is required.');
  } else if (!PASSWORD_STRENGTH_REGEX.test(rawPassword)) {
    errors.push(
      'Password must be at least 8 characters and include at least one letter and one number.'
    );
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  req.body = {
    name: trimmedName,
    email: normalizedEmail,
    password: rawPassword,
  };

  next();
};

/**
 * Validates login credentials (email, password).
 */
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail) {
    errors.push('Email is required.');
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.push('Please provide a valid email address.');
  }

  if (!rawPassword) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  req.body = {
    email: normalizedEmail,
    password: rawPassword,
  };

  next();
};

/**
 * Validates profile update fields (name, avatar).
 */
export const validateProfileUpdate = (req, res, next) => {
  const { name, avatar } = req.body || {};
  const errors = [];
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      errors.push('Name cannot be empty.');
    } else {
      const trimmedName = name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 80) {
        errors.push('Name must be between 2 and 80 characters.');
      } else {
        updates.name = trimmedName;
      }
    }
  }

  if (avatar !== undefined) {
    if (typeof avatar !== 'string') {
      errors.push('Avatar must be a valid URL string.');
    } else {
      const trimmedAvatar = avatar.trim();
      if (trimmedAvatar.length > 500) {
        errors.push('Avatar URL cannot exceed 500 characters.');
      } else if (
        trimmedAvatar &&
        !/^https?:\/\/\S+$/i.test(trimmedAvatar)
      ) {
        errors.push('Avatar must be a valid http:// or https:// URL.');
      } else {
        updates.avatar = trimmedAvatar;
      }
    }
  }

  if (errors.length === 0 && Object.keys(updates).length === 0) {
    errors.push('Provide at least one profile field (name or avatar) to update.');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  req.validatedProfileUpdates = updates;
  next();
};
