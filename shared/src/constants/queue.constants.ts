export const RENDER_QUEUE_NAME = 'video-render-jobs';

export const REDIS_CHANNELS = {
  RENDER_PROGRESS: 'render:progress',
  RENDER_CANCEL: 'render:cancel',
} as const;
