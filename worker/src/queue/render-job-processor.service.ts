import { RenderStatus } from '@videoai/database';
import type { RenderProgressEvent } from '@videoai/shared';
import { rm } from 'fs/promises';
import os from 'os';
import path from 'path';
import type { WorkerConfigService } from '../config/worker-config.service';
import type { RenderJobRepository } from '../database/render-job.repository';
import type { WorkerRedisService } from '../redis/worker-redis.service';
import type { RemotionRenderService } from '../remotion/remotion-render.service';
import type { StorageProvider } from '../storage/storage.provider';
import { PROGRESS_THROTTLE_MS } from './constants/progress-throttle-ms.constant';
import type { RenderCancelRegistryService } from './render-cancel-registry.service';
import type { RenderQueueJob } from './types/render-queue-job.type';

export class RenderJobProcessorService {
  private readonly config: WorkerConfigService;
  private readonly repository: RenderJobRepository;
  private readonly redis: WorkerRedisService;
  private readonly storage: StorageProvider;
  private readonly renderer: RemotionRenderService;
  private readonly cancelRegistry: RenderCancelRegistryService;

  public constructor(
    config: WorkerConfigService,
    repository: RenderJobRepository,
    redis: WorkerRedisService,
    storage: StorageProvider,
    renderer: RemotionRenderService,
    cancelRegistry: RenderCancelRegistryService,
  ) {
    this.config = config;
    this.repository = repository;
    this.redis = redis;
    this.storage = storage;
    this.renderer = renderer;
    this.cancelRegistry = cancelRegistry;
  }

  public async process(job: RenderQueueJob): Promise<void> {
    const { jobId, userId, templateId, inputProps } = job.data;
    const state = await this.repository.findStateById(jobId);

    if (!state) {
      return;
    }

    if (state.status === RenderStatus.CANCELLED || state.status === RenderStatus.COMPLETED) {
      return;
    }

    const started = await this.repository.markProcessing(jobId);

    if (!started) {
      return;
    }

    const controller = this.cancelRegistry.register(jobId);
    const tempOutputPath = this.buildTempOutputPath(jobId);
    const startedAtMs = Date.now();

    let lastProgressSentAt = 0;
    let lastProgressValue = -1;

    await this.publishEvent({
      jobId,
      userId,
      status: RenderStatus.PROCESSING,
      progress: 0,
      timestamp: new Date().toISOString(),
    });

    try {
      const renderResult = await this.renderer.renderVideo({
        jobId,
        templateId,
        inputProps,
        outputPath: tempOutputPath,
        abortSignal: controller.signal,
        onProgress: (progressPercent) => {
          const now = Date.now();
          const boundedProgress = Math.min(99, Math.max(0, progressPercent));

          if (
            boundedProgress === lastProgressValue ||
            now - lastProgressSentAt < PROGRESS_THROTTLE_MS
          ) {
            return;
          }

          lastProgressSentAt = now;
          lastProgressValue = boundedProgress;

          void this.handleProgressUpdate(jobId, userId, boundedProgress);
        },
      });

      if (await this.isCancelledInDb(jobId)) {
        return;
      }

      if (controller.signal.aborted) {
        throw new Error('Render interrupted by worker shutdown');
      }

      const storageKey = `renders/${userId}/${jobId}.mp4`;
      const uploadResult = await this.storage.uploadRenderFile(storageKey, renderResult.outputPath);

      const renderTimeMs = Date.now() - startedAtMs;
      const completed = await this.repository.markCompleted({
        jobId,
        outputStorageKey: uploadResult.storageKey,
        outputSizeBytes: uploadResult.sizeBytes,
        renderTimeMs,
        durationMs: renderResult.durationMs,
      });

      if (!completed) {
        return;
      }

      await this.publishEvent({
        jobId,
        userId,
        status: RenderStatus.COMPLETED,
        progress: 100,
        outputUrl: this.buildPublicOutputUrl(uploadResult.storageKey),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      if (await this.isCancelledInDb(jobId)) {
        return;
      }

      const maxAttempts = job.opts.attempts ?? 1;
      const currentAttempt = job.attemptsMade + 1;

      if (currentAttempt >= maxAttempts) {
        const errorMessage = this.extractErrorMessage(error);
        const errorCode = 'RENDER_FAILED';

        await this.repository.markFailed({
          jobId,
          errorCode,
          errorMessage,
        });

        await this.publishEvent({
          jobId,
          userId,
          status: RenderStatus.FAILED,
          progress: Math.max(0, lastProgressValue),
          errorCode,
          errorMessage,
          timestamp: new Date().toISOString(),
        });
      }

      throw error;
    } finally {
      this.cancelRegistry.unregister(jobId);
      await this.cleanupTempFile(tempOutputPath);
    }
  }

  private async handleProgressUpdate(
    jobId: string,
    userId: string,
    progress: number,
  ): Promise<void> {
    try {
      const updated = await this.repository.updateProgress(jobId, progress);

      if (!updated) {
        return;
      }

      await this.publishEvent({
        jobId,
        userId,
        status: RenderStatus.PROCESSING,
        progress,
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Временный сбой обновления прогресса не должен прерывать рендер
    }
  }

  private async publishEvent(event: RenderProgressEvent): Promise<void> {
    await this.redis.publishProgress(event);
  }

  private async isCancelledInDb(jobId: string): Promise<boolean> {
    const currentState = await this.repository.findStateById(jobId);

    return currentState?.status === RenderStatus.CANCELLED;
  }

  private async cleanupTempFile(filePath: string): Promise<void> {
    await rm(filePath, { force: true });
  }

  private buildTempOutputPath(jobId: string): string {
    return path.join(os.tmpdir(), `videoai-render-${jobId}-${Date.now()}.mp4`);
  }

  private buildPublicOutputUrl(storageKey: string): string {
    const env = this.config.getEnv();
    const baseUrl = env.S3_PUBLIC_BASE_URL.replace(/\/+$/, '');

    return `${baseUrl}/${env.S3_BUCKET}/${storageKey}`;
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message.slice(0, 500);
    }

    return 'Unknown render error';
  }
}
