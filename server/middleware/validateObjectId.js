import ApiError from '../utils/ApiError.js';
import { isValidObjectId } from '../utils/validation.js';

/**
 * Validates that a route parameter is a valid MongoDB ObjectId.
 */
export const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!isValidObjectId(id)) {
      return next(new ApiError(400, `Invalid ${paramName} identifier.`));
    }
    next();
  };
};
