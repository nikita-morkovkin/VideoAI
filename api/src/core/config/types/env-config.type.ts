import type { z } from 'zod';
import { envSchema } from '../schemas/env.schema';

export type EnvConfig = z.infer<typeof envSchema>;
