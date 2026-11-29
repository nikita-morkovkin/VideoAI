import { REDIS_CHANNELS, type RenderCancelSignal, type RenderProgressEvent } from '@videoai/shared';
import Redis from 'ioredis';
import type { WorkerConfigService } from '../config/worker-config.service';
import { renderCancelSignalSchema } from './schemas/render-cancel-signal.schema';

export class WorkerRedisService {
  private readonly config: WorkerConfigService;
  private readonly publisher: Redis;
  private readonly subscriber: Redis;

  public constructor(config: WorkerConfigService) {
    this.config = config;
    this.publisher = this.createConnection();
    this.subscriber = this.createConnection();
  }

  public async ping(): Promise<void> {
    await this.publisher.ping();
  }

  public async publishProgress(event: RenderProgressEvent): Promise<void> {
    const payload = JSON.stringify(event);

    await this.publisher.publish(REDIS_CHANNELS.RENDER_PROGRESS, payload);
  }

  public async subscribeToCancel(onCancel: (signal: RenderCancelSignal) => void): Promise<void> {
    this.subscriber.on('message', (channel: string, message: string) => {
      if (channel !== REDIS_CHANNELS.RENDER_CANCEL) {
        return;
      }

      const signal = this.parseCancelSignal(message);

      if (signal) {
        onCancel(signal);
      }
    });

    await this.subscriber.subscribe(REDIS_CHANNELS.RENDER_CANCEL);
  }

  public async close(): Promise<void> {
    await Promise.allSettled([this.subscriber.quit(), this.publisher.quit()]);
  }

  private createConnection(): Redis {
    const env = this.config.getEnv();

    return new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
    });
  }

  private parseCancelSignal(rawMessage: string): RenderCancelSignal | null {
    try {
      const parsedJson: unknown = JSON.parse(rawMessage);
      const validated = renderCancelSignalSchema.safeParse(parsedJson);

      if (!validated.success) {
        return null;
      }

      return validated.data;
    } catch {
      return null;
    }
  }
}
