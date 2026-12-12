/**
 * Sends a standardized JSON success response with success, message, and data fields.
 */
export const sendSuccess = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};
