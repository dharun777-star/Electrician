import { api } from './api';

export const businessService = {
  getProfile: () => api.get('/business-profile'),
  updateProfile: (data) => api.put('/business-profile', data)
};
