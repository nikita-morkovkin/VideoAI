import type { RenderQueuePayload } from '@videoai/shared';
import type { Job } from 'bullmq';

export type RenderQueueJob = Pick<Job<RenderQueuePayload>, 'data' | 'opts' | 'attemptsMade'>;
