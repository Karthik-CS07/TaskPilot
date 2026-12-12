import {
  getUserNotifications,
  markNotificationAsRead,
} from '../services/notificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleGetNotifications = async (req, res) => {
  const result = await getUserNotifications(req.user._id, req.query);
  return sendSuccess(res, 200, 'Notifications retrieved successfully.', result);
};

export const handleMarkNotificationRead = async (req, res) => {
  const notification = await markNotificationAsRead(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Notification marked as read.', { notification });
};
