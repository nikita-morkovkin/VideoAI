import { API_BASE_URL } from '@/constants/api.constants';
import { getStoredAuthToken } from '@/utils/auth-token.util';
import axios from 'axios';

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = getStoredAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
