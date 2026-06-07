'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Restore the session from a stored token on first load.
  async function loadUser() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }

  // Persist the token in both localStorage (for Axios) and cookies (for middleware).
  function persist(token, u) {
    localStorage.setItem('token', token);
    Cookies.set('token', token, { expires: 7 });
    Cookies.set('role', u.role, { expires: 7 });
    setUser(u);
  }

  function clearSession() {
    localStorage.removeItem('token');
    Cookies.remove('token');
    Cookies.remove('role');
    setUser(null);
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.token, data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    router.push(`/${data.user.role}`);
    return data.user;
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    persist(data.token, data.user);
    toast.success('Account created successfully!');
    router.push(`/${data.user.role}`);
    return data.user;
  }

  function logout() {
    clearSession();
    toast.success('Logged out');
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
