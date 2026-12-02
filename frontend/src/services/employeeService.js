import { api } from './api';

export const employeeService = {
  getAll: (params) => api.get('/employees', params),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  deactivate: (id) => api.delete(`/employees/${id}`),
  remove: (id) => api.delete(`/employees/${id}?permanent=true`),
  
  // Employee self-service
  getMyProfile: () => api.get('/employees/me'),
  updateMyProfile: (data) => api.put('/employees/me', data)
};
