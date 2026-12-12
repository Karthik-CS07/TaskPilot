import ApiError from '../utils/ApiError.js';

export const validateCreateComment = (req, res, next) => {
  const { content } = req.body || {};
  const trimmedContent = typeof content === 'string' ? content.trim() : '';

  if (!trimmedContent) {
    return next(new ApiError(400, 'Comment content is required.'));
  }

  if (trimmedContent.length > 2000) {
    return next(new ApiError(400, 'Comment cannot exceed 2000 characters.'));
  }

  req.validatedBody = { content: trimmedContent };
  next();
};
