import type { MediaType } from '@videoai/shared';
import { MEDIA_LIMITS, MEDIA_TYPE } from '@videoai/shared';

export function getMaxSizeBytes(mediaType: MediaType): number {
  switch (mediaType) {
    case MEDIA_TYPE.IMAGE: {
      return MEDIA_LIMITS.MAX_IMAGE_SIZE_BYTES;
    }

    case MEDIA_TYPE.AUDIO: {
      return MEDIA_LIMITS.MAX_AUDIO_SIZE_BYTES;
    }

    case MEDIA_TYPE.VIDEO: {
      return MEDIA_LIMITS.MAX_VIDEO_SIZE_BYTES;
    }
  }
}
