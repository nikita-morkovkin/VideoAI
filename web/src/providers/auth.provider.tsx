'use client';

import { apiClient } from '@/api/api-client';
import type { AuthContextValue } from '@/types/auth-context.types';
import type { LoginPayload, RegisterPayload } from '@/types/auth.types';
import {
  clearStoredAuthToken,
  getStoredAuthToken,
  setStoredAuthToken,
} from '@/utils/auth-token.util';
import type { AuthUserDto } from '@videoai/shared';
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

export const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const bootstrapAuth = async (): Promise<void> => {
      const storedToken = getStoredAuthToken();

      if (!storedToken) {
        setIsLoading(false);

        return;
      }

      setToken(storedToken);

      try {
        const currentUser = await apiClient.auth.me();

        setUser(currentUser);
      } catch {
        clearStoredAuthToken();
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAuth();
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<void> => {
    const response = await apiClient.auth.login(payload);

    setStoredAuthToken(response.accessToken);
    setToken(response.accessToken);
    setUser(response.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<void> => {
    const response = await apiClient.auth.register(payload);

    setStoredAuthToken(response.accessToken);
    setToken(response.accessToken);
    setUser(response.user);
  }, []);

  const logout = useCallback((): void => {
    clearStoredAuthToken();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
