import { RENDER_STATUS } from '@videoai/shared';
import type { RenderJob } from '../../../../generated/prisma/client';
import { MIN_ESTIMATED_WAIT_MS } from '../constants';
import type { QueueMetricsSnapshot } from '../types/queue-metrics-snapshot.type';
import type { RenderQueueEstimate } from '../types/render-queue-estimate.type';
import { estimateJobRenderMs } from './estimate-job-render-ms.util';

export function calculateQueueEstimate(
  job: RenderJob,
  snapshot: QueueMetricsSnapshot,
): RenderQueueEstimate {
  if (job.status === RENDER_STATUS.PROCESSING) {
    const totalRenderMs = estimateJobRenderMs(job.durationMs, snapshot.avgMsPerVideoSecond);

    const remainingFraction = Math.max(0, (100 - job.progress) / 100);

    const estimatedWaitMs = Math.max(
      MIN_ESTIMATED_WAIT_MS,
      Math.round(totalRenderMs * remainingFraction),
    );

    return {
      queuePosition: 0,
      estimatedWaitMs,
    };
  }

  if (job.status === RENDER_STATUS.QUEUED) {
    const queueIndex = snapshot.queuedJobs.findIndex((queuedJob) => queuedJob.id === job.id);

    const jobsAhead =
      queueIndex >= 0 ? snapshot.queuedJobs.slice(0, queueIndex) : snapshot.queuedJobs;

    let queuedAheadMs = 0;

    for (const queuedJob of jobsAhead) {
      queuedAheadMs += estimateJobRenderMs(queuedJob.durationMs, snapshot.avgMsPerVideoSecond);
    }

    const ownRenderMs = estimateJobRenderMs(job.durationMs, snapshot.avgMsPerVideoSecond);

    const waitBeforeStartMs =
      (snapshot.activeRemainingMs + queuedAheadMs) / snapshot.workerConcurrency;

    const estimatedWaitMs = Math.max(
      MIN_ESTIMATED_WAIT_MS,
      Math.round(waitBeforeStartMs + ownRenderMs),
    );

    const queuePosition = queueIndex >= 0 ? queueIndex + 1 : snapshot.queuedJobs.length + 1;

    return {
      queuePosition,
      estimatedWaitMs,
    };
  }

  return {
    queuePosition: null,
    estimatedWaitMs: null,
  };
}
