import type { MediaType } from '@videoai/shared';
import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MEDIA_TYPE,
} from '@videoai/shared';

export function detectMediaType(mimeType: string): MediaType | null {
  if (ALLOWED_IMAGE_MIME_TYPES.some((allowed) => allowed === mimeType)) {
    return MEDIA_TYPE.IMAGE;
  }

  if (ALLOWED_AUDIO_MIME_TYPES.some((allowed) => allowed === mimeType)) {
    return MEDIA_TYPE.AUDIO;
  }

  if (ALLOWED_VIDEO_MIME_TYPES.some((allowed) => allowed === mimeType)) {
    return MEDIA_TYPE.VIDEO;
  }

  return null;
}
