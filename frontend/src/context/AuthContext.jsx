import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'medislot_auth';

/**
 * Provides { user, token, role, login, logout } persisted in localStorage.
 */
export function AuthProvider({ children }) {
  // Read initial auth state from localStorage once on mount
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          user: parsed.user || null,
          token: parsed.token || null,
          role: parsed.user?.role || parsed.role || null,
        };
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    return { user: null, token: null, role: null };
  });

  // Save user & token to state and localStorage
  const login = (user, token) => {
    const nextAuth = {
      user,
      token,
      role: user?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  // Clear auth state and localStorage
  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
