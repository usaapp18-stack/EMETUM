import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type AuthRole = 'client' | 'admin';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  secondaryContact: string;
  role: AuthRole;
  mustChangePassword: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  adminNeedsSetup: boolean;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  setAuthSession: (user: AuthUser | null, token?: string | null) => void;
  refreshSession: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [adminNeedsSetup, setAdminNeedsSetup] = useState<boolean>(false);

  // Store Bearer session token strictly in memory (never localStorage/sessionStorage)
  const sessionTokenRef = useRef<string | null>(null);

  const authFetch = useCallback(async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers || {});
    if (sessionTokenRef.current && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${sessionTokenRef.current}`);
    }
    return fetch(input, {
      ...init,
      headers,
      credentials: 'same-origin',
    });
  }, []);

  const setAuthSession = useCallback((nextUser: AuthUser | null, token?: string | null) => {
    setUser(nextUser);
    if (token !== undefined) {
      sessionTokenRef.current = token;
    }
    if (nextUser?.role === 'admin') {
      setAdminNeedsSetup(false);
    }
    setLoading(false);
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await authFetch('/api/auth/me', { method: 'GET' });
      if (!response.ok) {
        setUser(null);
        return null;
      }
      const data = await response.json();
      setAdminNeedsSetup(Boolean(data?.adminNeedsSetup));
      if (data?.authenticated && data?.user) {
        setUser(data.user as AuthUser);
        return data.user as AuthUser;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear client session state even if network request failed
    } finally {
      sessionTokenRef.current = null;
      setUser(null);
    }
  }, [authFetch]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminNeedsSetup,
        authFetch,
        setAuthSession,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
