import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from '../services/taskService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const handleCreateTask = async (req, res) => {
  const task = await createTask(req.user._id, req.validatedBody);
  return sendSuccess(res, 201, 'Task created successfully.', { task });
};

export const handleGetTasks = async (req, res) => {
  const result = await listTasks(req.user._id, req.query);
  return sendSuccess(res, 200, 'Tasks retrieved successfully.', result);
};

export const handleGetProjectTasks = async (req, res) => {
  const result = await listTasks(req.user._id, req.query, req.params.projectId);
  return sendSuccess(res, 200, 'Project tasks retrieved successfully.', result);
};

export const handleGetTaskById = async (req, res) => {
  const task = await getTaskById(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Task retrieved successfully.', { task });
};

export const handleUpdateTask = async (req, res) => {
  const task = await updateTask(req.params.id, req.user._id, req.validatedBody);
  return sendSuccess(res, 200, 'Task updated successfully.', { task });
};

export const handleDeleteTask = async (req, res) => {
  const result = await deleteTask(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Task deleted successfully.', result);
};

export const handleUpdateTaskStatus = async (req, res) => {
  const task = await updateTask(req.params.id, req.user._id, req.validatedBody);
  return sendSuccess(res, 200, 'Task status updated successfully.', { task });
};

export const handleUpdateTaskPriority = async (req, res) => {
  const task = await updateTask(req.params.id, req.user._id, req.validatedBody);
  return sendSuccess(res, 200, 'Task priority updated successfully.', { task });
};
