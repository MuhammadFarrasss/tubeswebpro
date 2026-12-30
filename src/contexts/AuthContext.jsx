import React, { useState } from 'react';
import { authService } from '../services/api';
import { AuthContext } from './useAuthContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());
  const loading = false;

  const login = async (role, username, key) => {
    const session = await authService.login(role, username, key);
    setUser(session);
    return session;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
