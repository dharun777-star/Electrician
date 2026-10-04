import { api } from './api';

export const reportService = {
  getReport: (params) => api.get('/reports', params)
};
