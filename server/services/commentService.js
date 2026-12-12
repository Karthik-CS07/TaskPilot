import Comment from '../models/Comment.js';
import {
  buildPaginationMeta,
  parsePagination,
  SAFE_USER_FIELDS,
} from '../utils/validation.js';
import { recordActivity } from './activityService.js';
import { notifyUsers } from './notificationService.js';
import { getAuthorizedTask } from './taskService.js';

export const createTaskComment = async (taskId, userId, content) => {
  const { task, project } = await getAuthorizedTask(taskId, userId);

  const comment = await Comment.create({
    task: task._id,
    user: userId,
    content,
  });

  await Promise.all([
    recordActivity({
      userId,
      projectId: project._id,
      taskId: task._id,
      action: 'comment_added',
      details: { commentId: comment._id },
    }),
    notifyUsers({
      recipientIds: [task.createdBy, task.assignedTo],
      actorId: userId,
      title: 'New comment on task',
      message: `A new comment was added to "${task.title}".`,
      type: 'comment_added',
    }),
  ]);

  return Comment.findById(comment._id).populate('user', SAFE_USER_FIELDS);
};

export const getTaskComments = async (taskId, userId, query = {}) => {
  const { task } = await getAuthorizedTask(taskId, userId);
  const { page, limit, skip } = parsePagination(query, 20, 100);

  const filter = { task: task._id };

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate('user', SAFE_USER_FIELDS),
    Comment.countDocuments(filter),
  ]);

  return {
    comments,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};
