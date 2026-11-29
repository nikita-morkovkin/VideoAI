import type { AuthUserDto } from '@videoai/shared';
import type { LoginPayload, RegisterPayload } from './auth.types';

export interface AuthContextValue {
  user: AuthUserDto | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}
