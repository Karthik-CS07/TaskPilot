import api from './api';

export const getTasks = async (params = {}) => {
  const { data } = await api.get('/tasks', { params });
  return data.data;
};

export const getProjectTasks = async (projectId, params = {}) => {
  const { data } = await api.get(`/tasks/project/${projectId}`, { params });
  return data.data;
};

export const getTaskById = async (taskId) => {
  const { data } = await api.get(`/tasks/${taskId}`);
  return data.data.task;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const updateTask = async (taskId, payload) => {
  const { data } = await api.put(`/tasks/${taskId}`, payload);
  return data;
};

export const deleteTask = async (taskId) => {
  const { data } = await api.delete(`/tasks/${taskId}`);
  return data;
};

export const updateTaskStatus = async (taskId, status) => {
  const { data } = await api.patch(`/tasks/${taskId}/status`, { status });
  return data;
};

export const updateTaskPriority = async (taskId, priority) => {
  const { data } = await api.patch(`/tasks/${taskId}/priority`, { priority });
  return data;
};

export const getTaskComments = async (taskId, params = {}) => {
  const { data } = await api.get(`/tasks/${taskId}/comments`, { params });
  return data.data;
};

export const addTaskComment = async (taskId, content) => {
  const { data } = await api.post(`/tasks/${taskId}/comments`, { content });
  return data;
};
