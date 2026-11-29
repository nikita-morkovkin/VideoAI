import { RENDER_QUEUE_NAME, type RenderQueuePayload } from '@videoai/shared';
import { Worker, type Job } from 'bullmq';
import type { WorkerConfigService } from '../config/worker-config.service';
import type { RenderJobProcessorService } from './render-job-processor.service';

export class RenderQueueWorkerService {
  private readonly config: WorkerConfigService;
  private readonly processor: RenderJobProcessorService;
  private worker: Worker<RenderQueuePayload> | null = null;

  public constructor(config: WorkerConfigService, processor: RenderJobProcessorService) {
    this.config = config;
    this.processor = processor;
  }

  public async close(): Promise<void> {
    if (this.worker === null) {
      return;
    }

    await this.worker.close();
    this.worker = null;
  }

  public start(): void {
    const env = this.config.getEnv();

    this.worker = new Worker<RenderQueuePayload>(
      RENDER_QUEUE_NAME,
      async (job: Job<RenderQueuePayload>) => {
        await this.processor.process(job);
      },
      {
        connection: {
          host: env.REDIS_HOST,
          port: env.REDIS_PORT,
          maxRetriesPerRequest: null,
        },
        concurrency: env.WORKER_CONCURRENCY,
      },
    );

    this.worker.on('failed', (job, error) => {
      const jobId = job?.data.jobId ?? job?.id ?? 'unknown';

      console.error(`[worker] Job ${jobId} failed:`, error.message);
    });

    this.worker.on('error', (error) => {
      console.error('[worker] BullMQ worker error:', error.message);
    });
  }
}
