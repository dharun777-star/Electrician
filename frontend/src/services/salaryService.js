import { api } from './api';

export const salaryService = {
  calculate: (data) => api.post('/salary/calculate', data),
  getRecords: (month) => api.get('/salary', { month }),
  update: (id, data) => api.put(`/salary/${id}`, data),
  
  // Employee self-service
  getMySalary: (month) => api.get('/salary/me', { month }),
  getMyHistory: () => api.get('/salary/my-history')
};
