'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/me')
      .then(({ data }) => setUser(data.store))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Devolve a loja que entrou: pode não ser a da URL
  const login = async (email, password) => {
    await api.post('/login', { email, password });
    const { data } = await api.get('/me');
    setUser(data.store);
    return data.store;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);