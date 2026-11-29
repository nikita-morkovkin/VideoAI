'use client';

import { authFormSchema } from '@/schemas/auth.schema';
import type { AuthMode } from '@/types/auth-mode.types';
import type { AuthFormValues } from '@/types/auth.types';
import { getApiErrorMessage } from '@/utils/api-error.util';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type SyntheticEvent } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { useAuth } from './useAuth.hook';

type ReturnProps = {
  mode: AuthMode;
  serverError: string | null;
  isSubmitting: boolean;
  register: UseFormRegister<AuthFormValues>;
  errors: FieldErrors<AuthFormValues>;
  handleModeChange: (nextMode: AuthMode) => void;
  handleFormSubmit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>;
};

export const useAuthForm = (): ReturnProps => {
  const { login, register: registerUser } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authFormSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
    },
  });

  const handleModeChange = (nextMode: AuthMode): void => {
    setMode(nextMode);
    setServerError(null);
    form.clearErrors();
  };

  const onValidSubmit = async (values: AuthFormValues): Promise<void> => {
    setServerError(null);

    try {
      if (mode === 'login') {
        await login({
          email: values.email,
          password: values.password,
        });
      } else {
        const trimmedName = values.name?.trim() ?? '';

        await registerUser({
          email: values.email,
          password: values.password,
          name: trimmedName.length > 0 ? trimmedName : undefined,
        });
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Не удалось выполнить вход. Проверьте данные.'));
    }
  };

  const handleFormSubmit = form.handleSubmit(onValidSubmit);

  return {
    mode,
    serverError,
    isSubmitting: form.formState.isSubmitting,
    register: form.register,
    errors: form.formState.errors,
    handleModeChange,
    handleFormSubmit,
  };
};
