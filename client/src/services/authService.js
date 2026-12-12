import api from './api';

export const extractApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallbackMessage;
};

export const registerUser = async ({ name, email, password }) => {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
};

export const loginUser = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

export const logoutUser = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const updateUserProfile = async (updates) => {
  const { data } = await api.put('/auth/profile', updates);
  return data;
};
