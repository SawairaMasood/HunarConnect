import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setInMemoryAuthToken } from '../services/apiClient';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'WORKER' | 'CUSTOMER' | 'PROVIDER' | 'ADMIN';
  preferredLanguage: 'en' | 'ur';
  province: string;
  district: string;
  tehsil?: string | null;
  cityVillage: string;
  avatarUrl?: string | null;
  workerProfile?: {
    id: string;
    headline: string;
    bio: string;
    isVerified: boolean;
    verificationStatus: string;
    onboardingStep: number;
    completionPercent: number;
  } | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: Record<string, unknown>) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setSessionFromToken: (token: string, user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setInMemoryAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: Record<string, unknown>) => {
    const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setInMemoryAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    }
    setInMemoryAuthToken(null);
    setUser(null);
  };

  const setSessionFromToken = (token: string, nextUser: AuthUser) => {
    setInMemoryAuthToken(token);
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        setSessionFromToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
