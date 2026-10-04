import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    const token = authService.getToken();
    if (storedUser && token) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    if (data.role !== 'ROLE_ADMIN' && data.role !== 'ADMIN') {
      authService.logout();
      throw new Error('Access denied. This portal is for Owner / Admin management only.');
    }
    const loggedInUser = {
      id: data.id,
      username: data.username,
      role: data.role,
      employeeId: data.employeeId,
      employeeName: data.employeeName
    };
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const isAdmin = user && (user.role === 'ROLE_ADMIN' || user.role === 'ADMIN');
  const isEmployee = user && (user.role === 'ROLE_EMPLOYEE' || user.role === 'EMPLOYEE');

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin, isEmployee, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
