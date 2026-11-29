import type { authFormSchema } from '@/schemas/auth.schema';
import type { z } from 'zod';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name?: string;
}

export type AuthMode = 'login' | 'register';

export type AuthFormValues = z.infer<typeof authFormSchema>;
