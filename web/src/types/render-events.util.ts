import type { RenderJobDto, RenderProgressEvent } from '@videoai/shared';

export const RENDER_PROGRESS_EVENT_NAME = 'render.progress';

export const isRenderProgressEvent = (value: unknown): value is RenderProgressEvent => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return typeof candidate.jobId === 'string' && typeof candidate.status === 'string';
};

export const mergeRenderProgressEvent = (
  job: RenderJobDto,
  event: RenderProgressEvent,
): RenderJobDto => ({
  ...job,
  status: event.status,
  progress: event.progress,
  queuePosition: event.queuePosition !== undefined ? event.queuePosition : job.queuePosition,
  estimatedWaitMs:
    event.estimatedWaitMs !== undefined ? event.estimatedWaitMs : job.estimatedWaitMs,
  outputUrl: event.outputUrl !== undefined ? event.outputUrl : job.outputUrl,
  errorCode: event.errorCode !== undefined ? event.errorCode : job.errorCode,
  errorMessage: event.errorMessage !== undefined ? event.errorMessage : job.errorMessage,
});
