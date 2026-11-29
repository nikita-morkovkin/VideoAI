import type { MediaAssetDto } from '@videoai/shared';
import { axiosInstance } from './axios-instance';

export const mediaApi = {
  upload: async (file: File): Promise<MediaAssetDto> => {
    const formData = new FormData();

    formData.append('file', file);

    const { data } = await axiosInstance.post<MediaAssetDto>('/media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return data;
  },

  list: async (): Promise<MediaAssetDto[]> => {
    const { data } = await axiosInstance.get<MediaAssetDto[]>('/media');

    return data;
  },

  remove: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/media/${id}`);
  },
};
