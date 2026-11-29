import { z } from 'zod';

export const renderCancelSignalSchema = z.object({
  jobId: z.string().min(1),
  requestedAt: z.string().min(1),
});
