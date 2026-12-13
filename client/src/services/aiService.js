import api from './api';

export const generateTaskBreakdown = async (payload) => {
  const { data } = await api.post('/ai/breakdown', payload);
  return data.data;
};

export const recommendTaskPriority = async (payload) => {
  const { data } = await api.post('/ai/priority', payload);
  return data.data;
};

export const generateDailyPlan = async (payload) => {
  const { data } = await api.post('/ai/daily-plan', payload);
  return data.data;
};

export const saveGeneratedTasks = async (payload) => {
  const { data } = await api.post('/ai/save-tasks', payload);
  return data;
};
