/**
 * Operational API error carrying an HTTP status code and optional field errors.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

export default ApiError;
