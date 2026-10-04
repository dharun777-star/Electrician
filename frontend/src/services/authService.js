import { api } from './api';

export const authService = {
  login: async (username, password) => {
    const data = await api.post('/auth/login', { username, password });
    if (data && data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        id: data.id,
        username: data.username,
        role: data.role,
        employeeId: data.employeeId,
        employeeName: data.employeeName
      }));
    }
    return data;
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
