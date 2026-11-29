import { AuthContext } from '@/providers/auth.provider';
import type { AuthContextValue } from '@/types/auth-context.types';
import { useContext } from 'react';

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
};
