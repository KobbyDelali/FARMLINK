import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem('farmlink_token');
    if (!t) { setLoading(false); return; }
    api.get('/auth/me').then(r => setUser(r.data)).finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('farmlink_token', data.token);
    setUser(data.user);
    return data.user;
  }
  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('farmlink_token', data.token);
    setUser(data.user);
    return data.user;
  }
  function logout() {
    localStorage.removeItem('farmlink_token');
    setUser(null);
  }

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </Ctx.Provider>
  );
}
export const useAuth = () => useContext(Ctx);