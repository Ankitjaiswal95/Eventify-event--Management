import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { adminService } from '../services/adminService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('eventify_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eventify_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('eventify_token')));

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem('eventify_token', nextToken);
    localStorage.setItem('eventify_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('eventify_token');
    localStorage.removeItem('eventify_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authService.getMe();
        setUser(res.user);
        localStorage.setItem('eventify_user', JSON.stringify(res.user));
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token, clearAuth]);

  const registerOrganization = async (formData) => {
    const res = await authService.register(formData);
    persistAuth(res.token, res.user);
    return res;
  };

  const loginOrganization = async (credentials) => {
    const res = await authService.login(credentials);
    persistAuth(res.token, res.user);
    return res;
  };

  const loginAdmin = async (credentials) => {
    const res = await adminService.login(credentials);
    persistAuth(res.token, res.user);
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore network logout failure
    }
    clearAuth();
  };

  const refreshUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('eventify_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        registerOrganization,
        loginOrganization,
        loginAdmin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
