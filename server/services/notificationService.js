import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import { buildPaginationMeta, parsePagination } from '../utils/validation.js';

/**
 * Creates a single user notification.
 */
export const createNotification = async ({
  recipientId,
  title,
  message,
  type = 'info',
}) => {
  if (!recipientId) {
    return null;
  }

  return Notification.create({
    recipient: recipientId,
    title,
    message,
    type,
  });
};

/**
 * Notifies unique recipients excluding the acting user.
 */
export const notifyUsers = async ({
  recipientIds = [],
  actorId,
  title,
  message,
  type = 'info',
}) => {
  const actorStr = actorId ? actorId.toString() : null;
  const uniqueIds = [
    ...new Set(
      recipientIds
        .filter(Boolean)
        .map((id) => id.toString())
        .filter((id) => id !== actorStr)
    ),
  ];

  if (uniqueIds.length === 0) {
    return [];
  }

  return Notification.insertMany(
    uniqueIds.map((recipient) => ({
      recipient,
      title,
      message,
      type,
    }))
  );
};

/**
 * Retrieves notifications for the authenticated user with optional read-state filtering.
 */
export const getUserNotifications = async (userId, query = {}) => {
  const { page, limit, skip } = parsePagination(query, 20, 100);
  const filter = { recipient: userId };

  if (query.isRead !== undefined) {
    if (query.isRead !== 'true' && query.isRead !== 'false') {
      throw new ApiError(400, 'isRead filter must be true or false.');
    }
    filter.isRead = query.isRead === 'true';
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

/**
 * Marks a single notification as read after verifying recipient ownership.
 */
export const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);

  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  if (notification.recipient.toString() !== userId.toString()) {
    throw new ApiError(403, 'You are not authorized to update this notification.');
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return notification;
};
