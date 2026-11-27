import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';

import { AppConfigService } from '../config/app-config.service';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  public constructor(private readonly appConfigService: AppConfigService) {
    const host = this.appConfigService.get('REDIS_HOST');
    const port = this.appConfigService.get('REDIS_PORT');

    this.client = new Redis({
      host,
      port,
      connectTimeout: 2000,
      commandTimeout: 2000,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });

    this.client.on('error', (error: Error) => {
      this.logger.error(`Redis client error: ${error.message}`);
    });
  }

  public async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }

  public async ping(): Promise<string> {
    return this.client.ping();
  }

  public async publish(channel: string, payload: string): Promise<number> {
    return this.client.publish(channel, payload);
  }

  public getClient(): Redis {
    return this.client;
  }

  public createDuplicateClient(): Redis {
    const host = this.appConfigService.get('REDIS_HOST');
    const port = this.appConfigService.get('REDIS_PORT');

    const duplicate = new Redis({
      host,
      port,
      maxRetriesPerRequest: null,
    });

    duplicate.on('error', (error: Error) => {
      this.logger.error(`Redis subscriber error: ${error.message}`);
    });

    return duplicate;
  }
}
