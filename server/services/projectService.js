import Comment from '../models/Comment.js';
import Project, { PROJECT_STATUSES } from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
  SAFE_USER_FIELDS,
} from '../utils/validation.js';
import { recordActivity } from './activityService.js';
import { notifyUsers } from './notificationService.js';

const populateProject = (query) =>
  query
    .populate('owner', SAFE_USER_FIELDS)
    .populate('members', SAFE_USER_FIELDS);

export const isProjectOwner = (project, userId) => {
  const ownerId = project.owner?._id
    ? project.owner._id.toString()
    : project.owner.toString();
  return ownerId === userId.toString();
};

export const isProjectAuthorized = (project, userId) => {
  if (isProjectOwner(project, userId)) {
    return true;
  }

  const userStr = userId.toString();
  return project.members.some((member) => {
    const memberId = member?._id ? member._id.toString() : member.toString();
    return memberId === userStr;
  });
};

export const getAuthorizedProject = async (projectId, userId, { requireOwner = false } = {}) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }

  if (requireOwner) {
    if (!isProjectOwner(project, userId)) {
      throw new ApiError(403, 'Only the project owner can perform this action.');
    }
  } else if (!isProjectAuthorized(project, userId)) {
    throw new ApiError(403, 'You are not authorized to access this project.');
  }

  return project;
};

export const createProject = async (ownerId, payload) => {
  const ownerStr = ownerId.toString();
  const requestedMemberIds = (payload.members || []).filter((id) => id !== ownerStr);

  if (requestedMemberIds.length > 0) {
    const foundUsersCount = await User.countDocuments({
      _id: { $in: requestedMemberIds },
    });
    if (foundUsersCount !== requestedMemberIds.length) {
      throw new ApiError(400, 'One or more specified project members do not exist.');
    }
  }

  const project = await Project.create({
    name: payload.name,
    description: payload.description ?? '',
    owner: ownerId,
    members: requestedMemberIds,
    status: payload.status ?? 'active',
    startDate: payload.startDate ?? null,
    deadline: payload.deadline ?? null,
  });

  await recordActivity({
    userId: ownerId,
    projectId: project._id,
    action: 'project_created',
    details: { projectName: project.name },
  });

  if (requestedMemberIds.length > 0) {
    await notifyUsers({
      recipientIds: requestedMemberIds,
      actorId: ownerId,
      title: 'Added to project',
      message: `You have been added to project "${project.name}".`,
      type: 'project_member_added',
    });
  }

  return populateProject(Project.findById(project._id));
};

export const listUserProjects = async (userId, query = {}) => {
  const { page, limit, skip } = parsePagination(query, 10, 100);
  const filter = {
    $or: [{ owner: userId }, { members: userId }],
  };

  if (query.status) {
    if (!PROJECT_STATUSES.includes(query.status)) {
      throw new ApiError(400, `Status filter must be one of: ${PROJECT_STATUSES.join(', ')}.`);
    }
    filter.status = query.status;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    filter.name = { $regex: escapeRegex(query.search.trim()), $options: 'i' };
  }

  const sortField = query.sortBy === 'deadline' ? 'deadline' : 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const [projects, total] = await Promise.all([
    populateProject(
      Project.find(filter)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
    ),
    Project.countDocuments(filter),
  ]);

  return {
    projects,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const getProjectById = async (projectId, userId) => {
  const project = await populateProject(Project.findById(projectId));
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }

  if (!isProjectAuthorized(project, userId)) {
    throw new ApiError(403, 'You are not authorized to access this project.');
  }

  return project;
};

export const updateProject = async (projectId, userId, updates) => {
  const project = await getAuthorizedProject(projectId, userId, { requireOwner: true });

  const nextStartDate =
    updates.startDate !== undefined ? updates.startDate : project.startDate;
  const nextDeadline =
    updates.deadline !== undefined ? updates.deadline : project.deadline;

  if (nextStartDate && nextDeadline && nextDeadline < nextStartDate) {
    throw new ApiError(400, 'Deadline cannot be earlier than startDate.');
  }

  Object.assign(project, updates);
  await project.save();

  await recordActivity({
    userId,
    projectId: project._id,
    action: 'project_updated',
    details: { updatedFields: Object.keys(updates) },
  });

  return populateProject(Project.findById(project._id));
};

export const deleteProject = async (projectId, userId) => {
  const project = await getAuthorizedProject(projectId, userId, { requireOwner: true });

  const taskIds = await Task.find({ project: project._id }).distinct('_id');

  if (taskIds.length > 0) {
    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ project: project._id });
  }

  await project.deleteOne();

  return { projectId: project._id.toString() };
};

export const addProjectMember = async (projectId, ownerId, { userId, email }) => {
  const project = await getAuthorizedProject(projectId, ownerId, { requireOwner: true });

  const targetUser = userId
    ? await User.findById(userId).select(SAFE_USER_FIELDS)
    : await User.findOne({ email }).select(SAFE_USER_FIELDS);

  if (!targetUser) {
    throw new ApiError(404, 'User to add was not found.');
  }

  if (isProjectOwner(project, targetUser._id)) {
    throw new ApiError(409, 'Project owner is already part of this project.');
  }

  const alreadyMember = project.members.some(
    (memberId) => memberId.toString() === targetUser._id.toString()
  );
  if (alreadyMember) {
    throw new ApiError(409, 'User is already a member of this project.');
  }

  project.members.push(targetUser._id);
  await project.save();

  await Promise.all([
    recordActivity({
      userId: ownerId,
      projectId: project._id,
      action: 'project_member_added',
      details: {
        memberId: targetUser._id,
        memberName: targetUser.name,
        memberEmail: targetUser.email,
      },
    }),
    notifyUsers({
      recipientIds: [targetUser._id],
      actorId: ownerId,
      title: 'Added to project',
      message: `You were added to project "${project.name}".`,
      type: 'project_member_added',
    }),
  ]);

  return populateProject(Project.findById(project._id));
};
