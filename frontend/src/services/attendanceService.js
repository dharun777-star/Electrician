import { api } from './api';

export const attendanceService = {
  getByDate: (date) => api.get('/attendance', { date }),
  getHistory: (params) => api.get('/attendance/history', params),
  save: (data) => api.post('/attendance', data),
  saveBulk: (data) => api.post('/attendance/bulk', data),
  
  // Employee self-service
  getMyAttendance: (params) => api.get('/attendance/me', params),
  getMyToday: () => api.get('/attendance/me/today'),
  getMySummary: (params) => api.get('/attendance/summary', params),
  markSelf: (data) => api.post('/attendance/mark-self', data)
};
