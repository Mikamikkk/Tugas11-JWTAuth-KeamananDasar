import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  api,
  refreshAccessToken,
  registerUnauthorizedHandler,
} from '../lib/api';
import { clearAccessToken, setAccessToken } from '../lib/tokenStore';
import type { AuthResponse, User } from '../types/auth';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const didInitRef = useRef(false);

  const syncToken = (token: string | null) => {
    setAccessToken(token);
    setTokenState(token);
  };

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      syncToken(null);
      setUser(null);
    });
  }, []);

  // Pulihkan sesi saat aplikasi pertama kali dimuat (atau halaman di-reload)
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;

    refreshAccessToken()
      .then((data) => {
        syncToken(data.accessToken);
        setUser(data.user);
      })
      .catch(() => {
        syncToken(null);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    syncToken(res.data.accessToken);
    setUser(res.data.user);
  };

  const register = async (email: string, password: string, name?: string) => {
    await api.post('/auth/register', {
      email,
      password,
      ...(name?.trim() ? { name: name.trim() } : {}),
    });
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAccessToken();
      setTokenState(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}