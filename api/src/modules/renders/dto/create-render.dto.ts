import type { z } from 'zod';
import { createRenderSchema } from '../schemas';

export type CreateRenderDto = z.infer<typeof createRenderSchema>;
