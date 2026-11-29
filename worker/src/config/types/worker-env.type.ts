import type { z } from 'zod';
import type { workerEnvSchema } from '../schemas/worker-env.schema';

export type WorkerEnv = z.infer<typeof workerEnvSchema>;
