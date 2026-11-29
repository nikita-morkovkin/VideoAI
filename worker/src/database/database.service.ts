import { createPrismaClient, type PrismaClient } from '@videoai/database';
import type { WorkerConfigService } from '../config/worker-config.service';

export class DatabaseService {
  private readonly client: PrismaClient;

  public constructor(config: WorkerConfigService) {
    const env = config.getEnv();

    this.client = createPrismaClient(env.DATABASE_URL);
  }

  public async connect(): Promise<void> {
    await this.client.$connect();
  }

  public async ping(): Promise<void> {
    await this.client.$queryRaw`SELECT 1`;
  }

  public async close(): Promise<void> {
    await this.client.$disconnect();
  }

  public getClient(): PrismaClient {
    return this.client;
  }
}
