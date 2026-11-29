import type { LoginPayload, RegisterPayload } from '@/types/auth.types';
import type { AuthResponseDto, AuthUserDto } from '@videoai/shared';
import { axiosInstance } from './axios-instance';

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthResponseDto> => {
    const { data } = await axiosInstance.post<AuthResponseDto>('/auth/login', payload);

    return data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponseDto> => {
    const { data } = await axiosInstance.post<AuthResponseDto>('/auth/register', payload);

    return data;
  },

  me: async (): Promise<AuthUserDto> => {
    const { data } = await axiosInstance.get<AuthUserDto>('/auth/me');

    return data;
  },
};
