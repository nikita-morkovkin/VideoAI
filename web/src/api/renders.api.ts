import { API_BASE_URL } from '@/constants/api.constants';
import type { ClearRenderHistoryResponse } from '@/types/renders.types';
import type { CreateRenderRequestDto, RenderJobDto } from '@videoai/shared';
import { axiosInstance } from './axios-instance';

export const rendersApi = {
  create: async (payload: CreateRenderRequestDto): Promise<RenderJobDto> => {
    const { data } = await axiosInstance.post<RenderJobDto>('/renders', payload);

    return data;
  },

  list: async (): Promise<RenderJobDto[]> => {
    const { data } = await axiosInstance.get<RenderJobDto[]>('/renders');

    return data;
  },

  getById: async (id: string): Promise<RenderJobDto> => {
    const { data } = await axiosInstance.get<RenderJobDto>(`/renders/${id}`);

    return data;
  },

  cancel: async (id: string): Promise<RenderJobDto> => {
    const { data } = await axiosInstance.post<RenderJobDto>(`/renders/${id}/cancel`);

    return data;
  },

  remove: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/renders/${id}`);
  },

  clearHistory: async (): Promise<ClearRenderHistoryResponse> => {
    const { data } = await axiosInstance.delete<ClearRenderHistoryResponse>('/renders/history');

    return data;
  },

  getEventsUrl: (token: string): string => {
    const encodedToken = encodeURIComponent(token);

    return `${API_BASE_URL}/renders/events?token=${encodedToken}`;
  },
};
