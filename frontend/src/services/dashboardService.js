import { api } from './api';

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getEmployeeSummary: () => api.get('/dashboard/employee-summary')
};

export const locationService = {
  getLocations: (params) => api.get('/locations', params)
};
