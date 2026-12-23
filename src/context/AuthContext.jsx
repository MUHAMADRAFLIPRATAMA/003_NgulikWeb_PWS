import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AUTH_EXPIRED_EVENT,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest
} from '../api/client';
import { clearSession, getStoredUser, saveSession } from '../api/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleAuthExpired = () => {
      clearSession();
      setUser(null);
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    loading,
    async login(credentials) {
      setLoading(true);
      try {
        const data = await loginRequest(credentials);
        saveSession(data);
        setUser(data.user);
        return data;
      } finally {
        setLoading(false);
      }
    },
    async register(payload) {
      setLoading(true);
      try {
        return await registerRequest(payload);
      } finally {
        setLoading(false);
      }
    },
    async logout() {
      setLoading(true);
      try {
        await logoutRequest();
      } catch (error) {
        console.error('Logout API gagal:', error.message);
      } finally {
        clearSession();
        setUser(null);
        setLoading(false);
      }
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return context;
}
