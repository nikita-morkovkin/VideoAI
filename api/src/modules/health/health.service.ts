import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
import type { HealthCheckResult } from './types/health-check-result.type';
import type { ServiceHealthStatus } from './types/service-health-status.type';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  public constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  public async check(): Promise<HealthCheckResult> {
    const [database, redis] = await Promise.all([this.checkDatabase(), this.checkRedis()]);

    const isHealthy = database === 'ok' && redis === 'ok';
    const status: ServiceHealthStatus = isHealthy ? 'ok' : 'error';

    return {
      status,
      timestamp: new Date().toISOString(),
      services: {
        database,
        redis,
      },
    };
  }

  private async checkDatabase(): Promise<ServiceHealthStatus> {
    try {
      await this.prismaService.$queryRawUnsafe('SELECT 1');

      return 'ok';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);

      this.logger.error(`Database health check failed: ${message}`);

      return 'error';
    }
  }

  private async checkRedis(): Promise<ServiceHealthStatus> {
    try {
      const response = await this.redisService.ping();

      if (response !== 'PONG') {
        return 'error';
      }

      return 'ok';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);

      this.logger.error(`Redis health check failed: ${message}`);

      return 'error';
    }
  }
}
