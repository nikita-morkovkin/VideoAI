import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { RENDER_QUEUE_NAME } from '@videoai/shared';
import { Queue } from 'bullmq';
import { AppConfigService } from '../../core/config/app-config.service';
import { RENDER_JOB_ATTEMPTS, RENDER_JOB_BACKOFF_MS } from './constants';

import type { RenderQueuePayload } from '@videoai/shared';

@Injectable()
export class RenderQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(RenderQueueService.name);
  private readonly queue: Queue<RenderQueuePayload>;

  public constructor(private readonly appConfigService: AppConfigService) {
    const host = this.appConfigService.get('REDIS_HOST');
    const port = this.appConfigService.get('REDIS_PORT');

    this.queue = new Queue<RenderQueuePayload>(RENDER_QUEUE_NAME, {
      connection: {
        host,
        port,
      },
    });
  }

  public async onModuleDestroy(): Promise<void> {
    await this.queue.close();
  }

  public async enqueue(payload: RenderQueuePayload): Promise<void> {
    await this.queue.add('render', payload, {
      jobId: payload.jobId,
      attempts: RENDER_JOB_ATTEMPTS,
      backoff: {
        type: 'exponential',
        delay: RENDER_JOB_BACKOFF_MS,
      },
      removeOnComplete: 100,
      removeOnFail: 100,
    });
  }

  public async removeIfQueued(jobId: string): Promise<boolean> {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      return false;
    }

    const state = await job.getState();

    if (state === 'waiting' || state === 'delayed' || state === 'prioritized') {
      try {
        await job.remove();

        return true;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);

        this.logger.warn(
          `Could not remove BullMQ job ${jobId} (likely picked up by worker): ${message}`,
        );
      }
    }

    return false;
  }
}
