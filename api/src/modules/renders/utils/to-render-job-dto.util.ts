import type { RenderJobDto } from '@videoai/shared';
import type { RenderJob } from '../../../../generated/prisma/client';
import type { RenderQueueEstimate } from '../types/render-queue-estimate.type';
import { isPlainRecord } from './is-plain-record.util';

export function toRenderJobDto(
  job: RenderJob,
  estimate: RenderQueueEstimate,
  outputUrl: string | null,
): RenderJobDto {
  const inputProps = isPlainRecord(job.inputProps) ? job.inputProps : {};

  return {
    id: job.id,
    templateId: job.templateId,
    templateVersion: job.templateVersion,
    status: job.status,
    progress: job.progress,
    queuePosition: estimate.queuePosition,
    estimatedWaitMs: estimate.estimatedWaitMs,
    inputProps,
    outputUrl,
    outputSizeBytes: job.outputSizeBytes,
    durationMs: job.durationMs,
    renderTimeMs: job.renderTimeMs,
    attempts: job.attempts,
    errorCode: job.errorCode,
    errorMessage: job.errorMessage,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    startedAt: job.startedAt ? job.startedAt.toISOString() : null,
    completedAt: job.completedAt ? job.completedAt.toISOString() : null,
    cancelledAt: job.cancelledAt ? job.cancelledAt.toISOString() : null,
  };
}
