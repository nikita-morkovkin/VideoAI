import { z } from 'zod';

export const workerEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1),
  REDIS_HOST: z.string().min(1),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1).default('us-east-1'),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_PUBLIC_BASE_URL: z.url(),
  MEDIA_INTERNAL_BASE_URL: z.url().optional(),
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(16).default(2),
  REMOTION_CONCURRENCY: z.coerce.number().int().min(1).max(16).optional(),
  REMOTION_ENTRY_PATH: z.string().min(1).optional(),
  REMOTION_BROWSER_EXECUTABLE: z.string().min(1).optional(),
  REMOTION_GL: z.enum(['angle', 'egl', 'swiftshader', 'swangle', 'vulkan', 'angle-egl']).optional(),
});
