import { authApi } from './auth.api';
import { mediaApi } from './media.api';
import { rendersApi } from './renders.api';

export const apiClient = {
  auth: authApi,
  media: mediaApi,
  renders: rendersApi,
};
