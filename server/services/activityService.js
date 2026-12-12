import ActivityLog from '../models/ActivityLog.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import {
  buildPaginationMeta,
  isValidObjectId,
  parsePagination,
  SAFE_USER_FIELDS,
} from '../utils/validation.js';

/**
 * Records an audit trail entry for project and task actions.
 */
export const recordActivity = async ({
  userId,
  projectId = null,
  taskId = null,
  action,
  details = null,
}) => {
  return ActivityLog.create({
    user: userId,
    project: projectId,
    task: taskId,
    action,
    details,
  });
};

/**
 * Lists activity logs scoped strictly to projects the user owns or belongs to.
 */
export const getAuthorizedActivities = async (userId, query = {}) => {
  const { page, limit, skip } = parsePagination(query, 20, 100);
  const { project: projectId, task: taskId } = query;

  const accessibleProjectIds = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).distinct('_id');

  const accessibleSet = new Set(accessibleProjectIds.map((id) => id.toString()));

  if (projectId !== undefined) {
    if (!isValidObjectId(projectId)) {
      throw new ApiError(400, 'Invalid project query identifier.');
    }
    const projectExists = await Project.exists({ _id: projectId });
    if (!projectExists) {
      throw new ApiError(404, 'Project not found.');
    }
    if (!accessibleSet.has(projectId)) {
      throw new ApiError(403, 'You are not authorized to view activity for this project.');
    }
  }

  if (taskId !== undefined) {
    if (!isValidObjectId(taskId)) {
      throw new ApiError(400, 'Invalid task query identifier.');
    }
    const taskDoc = await Task.findById(taskId).select('project');
    if (!taskDoc) {
      throw new ApiError(404, 'Task not found.');
    }
    if (!accessibleSet.has(taskDoc.project.toString())) {
      throw new ApiError(403, 'You are not authorized to view activity for this task.');
    }
  }

  const filter = projectId
    ? { project: projectId }
    : {
        $or: [
          { project: { $in: accessibleProjectIds } },
          { project: null, user: userId },
        ],
      };

  if (taskId) {
    filter.task = taskId;
  }

  const [activities, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', SAFE_USER_FIELDS)
      .populate('project', 'name status')
      .populate('task', 'title status priority'),
    ActivityLog.countDocuments(filter),
  ]);

  return {
    activities,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};
