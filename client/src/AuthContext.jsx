import { createContext, useContext, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session') || 'null'));

  // mode is 'login' or 'register'
  async function signIn(mode, form) {
    const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
    localStorage.setItem('session', JSON.stringify(data));
    setSession(data);
  }

  function logout() {
    localStorage.removeItem('session');
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ user: session?.user, signIn, logout }}>{children}</AuthContext.Provider>
  );
}
