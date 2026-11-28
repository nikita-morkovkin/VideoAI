import { Injectable, Logger, MessageEvent, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { RenderCancelSignal, RenderProgressEvent } from '@videoai/shared';
import { REDIS_CHANNELS } from '@videoai/shared';
import type { Redis } from 'ioredis';
import { filter, interval, map, merge, Observable, Subject } from 'rxjs';
import { RedisService } from '../../core/redis/redis.service';
import { SSE_HEARTBEAT_INTERVAL_MS } from './constants';
import { parseRenderProgressEvent } from './utils';

@Injectable()
export class RenderEventsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RenderEventsService.name);
  private readonly eventsSubject = new Subject<RenderProgressEvent>();
  private subscriber: Redis | null = null;

  public constructor(private readonly redisService: RedisService) {}

  public async onModuleInit(): Promise<void> {
    const subscriber = this.redisService.createDuplicateClient();

    subscriber.on('message', (channel: string, message: string) => {
      this.handleRedisMessage(channel, message);
    });

    await subscriber.subscribe(REDIS_CHANNELS.RENDER_PROGRESS);

    this.subscriber = subscriber;
  }

  public async onModuleDestroy(): Promise<void> {
    this.eventsSubject.complete();

    if (this.subscriber) {
      await this.subscriber.unsubscribe(REDIS_CHANNELS.RENDER_PROGRESS);

      await this.subscriber.quit();

      this.subscriber = null;
    }
  }

  public async publishProgress(event: RenderProgressEvent): Promise<void> {
    await this.redisService.publish(REDIS_CHANNELS.RENDER_PROGRESS, JSON.stringify(event));
  }

  public async publishCancel(signal: RenderCancelSignal): Promise<void> {
    await this.redisService.publish(REDIS_CHANNELS.RENDER_CANCEL, JSON.stringify(signal));
  }

  public streamForUser(userId: string, jobId?: string): Observable<MessageEvent> {
    const progressStream$ = this.eventsSubject.asObservable().pipe(
      filter((event) => {
        if (event.userId !== userId) {
          return false;
        }

        if (jobId && event.jobId !== jobId) {
          return false;
        }

        return true;
      }),
      map((event): MessageEvent => ({
        type: 'render.progress',
        data: event,
      })),
    );

    const heartbeatStream$ = interval(SSE_HEARTBEAT_INTERVAL_MS).pipe(
      map((): MessageEvent => ({
        type: 'heartbeat',
        data: {
          timestamp: new Date().toISOString(),
        },
      })),
    );

    return merge(progressStream$, heartbeatStream$);
  }

  private handleRedisMessage(channel: string, message: string): void {
    if (channel !== REDIS_CHANNELS.RENDER_PROGRESS) {
      return;
    }

    const event = parseRenderProgressEvent(message);

    if (!event) {
      this.logger.warn('Received malformed render progress event');

      return;
    }

    this.eventsSubject.next(event);
  }
}
