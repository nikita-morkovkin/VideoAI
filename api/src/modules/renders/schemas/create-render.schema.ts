import { z } from 'zod';

export const createRenderSchema = z.object({
  templateId: z.string().trim().min(1),
  inputProps: z.record(z.string(), z.unknown()),
});
