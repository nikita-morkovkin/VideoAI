import dotenv from 'dotenv';
import { existsSync } from 'fs';
import path from 'path';
import { workerEnvSchema } from './schemas/worker-env.schema';
import type { WorkerEnv } from './types/worker-env.type';

export class WorkerConfigService {
  private readonly env: WorkerEnv;

  public constructor() {
    this.loadEnvFiles();

    const parsed = workerEnvSchema.safeParse(process.env);

    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');

      throw new Error(`Invalid worker environment configuration: ${issues}`);
    }

    this.env = parsed.data;
  }

  public getEnv(): WorkerEnv {
    return this.env;
  }

  private loadEnvFiles(): void {
    const candidatePaths = [
      path.resolve(process.cwd(), '.env'),
      path.resolve(process.cwd(), '../.env'),
    ];

    for (const candidatePath of candidatePaths) {
      if (existsSync(candidatePath)) {
        dotenv.config({ path: candidatePath });
      }
    }
  }
}
