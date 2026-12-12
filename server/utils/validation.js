import mongoose from 'mongoose';

export const SAFE_USER_FIELDS = 'name email avatar role';

/**
 * Checks whether a value is a valid 24-character hex MongoDB ObjectId.
 */
export const isValidObjectId = (value) => {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
};

/**
 * Escapes special regex characters so user search queries cannot cause ReDoS or syntax errors.
 */
export const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Parses and clamps pagination query parameters (page and limit).
 */
export const parsePagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);

  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const limit =
    Number.isNaN(parsedLimit) || parsedLimit < 1
      ? defaultLimit
      : Math.min(parsedLimit, maxLimit);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

/**
 * Builds consistent pagination metadata for list responses.
 */
export const buildPaginationMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
