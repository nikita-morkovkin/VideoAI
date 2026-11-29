import axios from 'axios';

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
};

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const status = error.response?.status;
    const rawMessage = error.response?.data?.message;

    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
      return rawMessage.join('. ');
    }

    if (typeof rawMessage === 'string' && rawMessage.trim().length > 0) {
      return rawMessage;
    }

    if (status === 413) {
      return 'Файл слишком большой. Максимальный размер: 15 МБ для фото и 25 МБ для аудио.';
    }

    if (status === 401) {
      return 'Неверный email или пароль, либо сессия истекла.';
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
};
