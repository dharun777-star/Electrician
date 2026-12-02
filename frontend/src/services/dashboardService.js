import { api } from './api';

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getEmployeeSummary: () => api.get('/dashboard/employee-summary')
};

export const locationService = {
  getLocations: (params) => api.get('/locations', params),
  trackByPhone: (phone) => api.get('/locations/track', { phone }),
  publicCheckin: (data) => api.post('/locations/public-checkin', data),
  getPublicWorkerInfo: (phone) => api.get('/locations/public-worker-info', { phone })
};
