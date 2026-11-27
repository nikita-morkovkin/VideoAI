export const MEDIA_TYPE = {
  IMAGE: 'IMAGE',
  AUDIO: 'AUDIO',
  VIDEO: 'VIDEO',
} as const;

export type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE];

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'audio/aac',
  'audio/ogg',
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = ['video/mp4', 'video/webm'] as const;

export const MEDIA_LIMITS = {
  MAX_IMAGE_SIZE_BYTES: 15 * 1024 * 1024,
  MAX_AUDIO_SIZE_BYTES: 25 * 1024 * 1024,
  MAX_VIDEO_SIZE_BYTES: 100 * 1024 * 1024,
  NORMALIZED_IMAGE_MAX_WIDTH: 1920,
  NORMALIZED_IMAGE_MAX_HEIGHT: 1920,
  NORMALIZED_IMAGE_QUALITY: 88,
  MAX_AUDIO_DURATION_MS: 300_000,
} as const;

export const VIDEO_PRESETS = {
  VERTICAL_9_16: {
    width: 1080,
    height: 1920,
    fps: 30,
    aspectRatio: '9:16',
  },
  HORIZONTAL_16_9: {
    width: 1920,
    height: 1080,
    fps: 30,
    aspectRatio: '16:9',
  },
} as const;
