import { RenderStatus } from '@videoai/database';
import type { DatabaseService } from './database.service';
import type { CompleteRenderJobParams } from './types/complete-render-job-params.type';
import type { FailRenderJobParams } from './types/fail-render-job-params.type';
import type { RenderJobState } from './types/render-job-state.type';

export class RenderJobRepository {
  private readonly database: DatabaseService;

  public constructor(database: DatabaseService) {
    this.database = database;
  }

  public async findStateById(jobId: string): Promise<RenderJobState | null> {
    const client = this.database.getClient();

    return client.renderJob.findUnique({
      where: { id: jobId },
      select: {
        id: true,
        status: true,
        attempts: true,
      },
    });
  }

  public async markProcessing(jobId: string): Promise<boolean> {
    const client = this.database.getClient();

    const result = await client.renderJob.updateMany({
      where: {
        id: jobId,
        status: {
          notIn: [RenderStatus.CANCELLED, RenderStatus.COMPLETED],
        },
      },
      data: {
        status: RenderStatus.PROCESSING,
        startedAt: new Date(),
        attempts: { increment: 1 },
        errorCode: null,
        errorMessage: null,
      },
    });

    return result.count > 0;
  }

  public async updateProgress(jobId: string, progress: number): Promise<boolean> {
    const client = this.database.getClient();
    const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

    const result = await client.renderJob.updateMany({
      where: {
        id: jobId,
        status: RenderStatus.PROCESSING,
      },
      data: {
        progress: clampedProgress,
      },
    });

    return result.count > 0;
  }

  public async markCompleted(params: CompleteRenderJobParams): Promise<boolean> {
    const client = this.database.getClient();

    const result = await client.renderJob.updateMany({
      where: {
        id: params.jobId,
        status: RenderStatus.PROCESSING,
      },
      data: {
        status: RenderStatus.COMPLETED,
        progress: 100,
        outputStorageKey: params.outputStorageKey,
        outputSizeBytes: params.outputSizeBytes,
        renderTimeMs: params.renderTimeMs,
        ...(params.durationMs !== null ? { durationMs: params.durationMs } : {}),
        errorCode: null,
        errorMessage: null,
        completedAt: new Date(),
      },
    });

    return result.count > 0;
  }

  public async markFailed(params: FailRenderJobParams): Promise<boolean> {
    const client = this.database.getClient();

    const result = await client.renderJob.updateMany({
      where: {
        id: params.jobId,
        status: {
          notIn: [RenderStatus.CANCELLED, RenderStatus.COMPLETED],
        },
      },
      data: {
        status: RenderStatus.FAILED,
        errorCode: params.errorCode,
        errorMessage: params.errorMessage,
        completedAt: new Date(),
      },
    });

    return result.count > 0;
  }
}
