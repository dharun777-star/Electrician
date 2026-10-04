import { api } from './api';

export const workLogService = {
  startWork: (data) => api.post('/work-logs/start', data),
  endWork: (data) => api.post('/work-logs/end', data),
  getActiveSession: (employeeId) => api.get('/work-logs/active', { employeeId }),
  getMyHistory: (params) => api.get('/work-logs/my-history', params),
  getAll: (params) => api.get('/work-logs', params),
  create: (data) => api.post('/work-logs/manual', data),
  update: (id, data) => api.put(`/work-logs/${id}`, data),
  delete: (id) => api.delete(`/work-logs/${id}`)
};
