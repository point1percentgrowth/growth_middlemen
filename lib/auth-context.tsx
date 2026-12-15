'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { PlatformUser, UserRole } from './types';

interface AuthState {
  user: PlatformUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  signOut: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PlatformUser | null>(null);
  const [loading, setLoading] = useState(true);
  const loadUser = useCallback(async () => {
    const response = await fetch('/api/auth/me', { cache: 'no-store' });
    const { user } = await response.json();
    setUser(user || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const signOut = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.assign('/');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  seeker: 'Job Seeker',
  employer: 'Employer / Recruiter',
  admin: 'Admin',
};

export const DASHBOARD_BY_ROLE: Record<UserRole, string> = {
  seeker: '/dashboard',
  employer: '/employer',
  admin: '/admin',
};
