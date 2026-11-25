import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserSession } from '../types';
import { localStorageService } from '../services/storage/localStorageService';

interface AuthContextValue {
  isAuthenticated: boolean;
  user: UserSession['user'];
  login: (email: string, pass: string, remember: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  demoCredentials: { email: string; pass: string };
}

const DEMO_CREDENTIALS = {
  email: 'admin@kashianupam.com',
  pass: 'admin123',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<UserSession>(() => localStorageService.getAuthSession());

  useEffect(() => {
    const handleAuthChange = () => {
      setSession(localStorageService.getAuthSession());
    };
    window.addEventListener('kashi_auth_updated', handleAuthChange);
    return () => {
      window.removeEventListener('kashi_auth_updated', handleAuthChange);
    };
  }, []);

  const login = async (email: string, pass: string, _remember: boolean): Promise<{ success: boolean; error?: string }> => {
    // Artificial latency for realistic UX feel
    await new Promise((r) => setTimeout(r, 600));

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (
      (cleanEmail === DEMO_CREDENTIALS.email || cleanEmail === 'admin@hotel.com') &&
      cleanPass === DEMO_CREDENTIALS.pass
    ) {
      const newSession: UserSession = {
        isAuthenticated: true,
        user: {
          email: cleanEmail,
          name: 'General Manager',
          role: 'Hotel Administrator',
        },
        token: `mock-jwt-${Date.now()}`,
      };
      setSession(newSession);
      localStorageService.saveAuthSession(newSession);
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid credentials. Please use demo credentials: admin@kashianupam.com / admin123',
    };
  };

  const logout = () => {
    setSession({ isAuthenticated: false, user: null });
    localStorageService.clearAuthSession();
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: session.isAuthenticated,
        user: session.user,
        login,
        logout,
        demoCredentials: DEMO_CREDENTIALS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
