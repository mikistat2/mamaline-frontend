import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pregnancy, setPregnancy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('anc_token');
    if (!token) { setLoading(false); return; }
    try {
      const data = await authService.getMe();
      setUser(data.user);
      setPregnancy(data.pregnancy);
      setIsAuthenticated(true);
    } catch {
      localStorage.removeItem('anc_token');
      localStorage.removeItem('anc_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('anc_token', data.token);
    localStorage.setItem('anc_user', JSON.stringify(data.user));
    setUser(data.user);
    setIsAuthenticated(true);
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    localStorage.setItem('anc_token', data.token);
    setUser(data.user);
    setIsAuthenticated(true);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('anc_token');
    localStorage.removeItem('anc_user');
    setUser(null);
    setPregnancy(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  const updatePregnancy = (data) => {
    setPregnancy(data);
  };

  return (
    <AuthContext.Provider value={{
      user, pregnancy, loading, isAuthenticated,
      login, register, logout, updateUser, updatePregnancy, loadUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
