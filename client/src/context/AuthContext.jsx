import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('afza_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('afza_token'))
      .finally(() => setLoading(false));
  }, []);

  // Keep the UI in sync if the token changed in another tab (e.g. a patient
  // logged in over a doctor session) or the session expired.
  useEffect(() => {
    const syncUser = async () => {
      if (!localStorage.getItem('afza_token')) {
        setUser(null);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('afza:unauthorized', syncUser);
    window.addEventListener('afza:forbidden', syncUser);
    return () => {
      window.removeEventListener('afza:unauthorized', syncUser);
      window.removeEventListener('afza:forbidden', syncUser);
    };
  }, []);

  const saveSession = (data) => {
    localStorage.setItem('afza_token', data.token);
    setUser(data.user);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('afza_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
