import { RENDER_STATUS } from '@videoai/shared';
import { z } from 'zod';

export const renderProgressEventSchema = z.object({
  jobId: z.string().min(1),
  userId: z.string().min(1),
  status: z.enum([
    RENDER_STATUS.QUEUED,
    RENDER_STATUS.PROCESSING,
    RENDER_STATUS.COMPLETED,
    RENDER_STATUS.FAILED,
    RENDER_STATUS.CANCELLED,
  ]),
  progress: z.number().min(0).max(100),
  queuePosition: z.number().int().min(0).nullable().optional(),
  estimatedWaitMs: z.number().int().min(0).nullable().optional(),
  outputUrl: z.string().nullable().optional(),
  errorCode: z.string().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
  timestamp: z.string().min(1),
});
