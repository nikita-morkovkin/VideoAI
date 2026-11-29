import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { RenderJob } from '@videoai/database';
import type { RenderJobDto, RenderQueuePayload } from '@videoai/shared';
import { RENDER_STATUS } from '@videoai/shared';
import { templateRegistry } from '@videoai/templates';
import { AppConfigService } from '../../core/config/app-config.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { StorageProvider } from '../storage/storage.provider';
import { DEFAULT_RENDER_MS_PER_VIDEO_SECOND } from './constants';
import { DELETABLE_RENDER_STATUSES } from './constants/deletable-render-statuses.constant';
import type { CreateRenderDto } from './dto/create-render.dto';
import { RenderEventsService } from './render-events.service';
import { RenderQueueService } from './render-queue.service';
import type { QueueMetricsSnapshot } from './types/queue-metrics-snapshot.type';
import type { RenderQueueEstimate } from './types/render-queue-estimate.type';
import {
  calculateQueueEstimate,
  computeIdempotencyKey,
  estimateJobRenderMs,
  toJsonObject,
  toRenderJobDto,
} from './utils';

@Injectable()
export class RendersService {
  private readonly logger = new Logger(RendersService.name);

  public constructor(
    private readonly prismaService: PrismaService,
    private readonly appConfigService: AppConfigService,
    private readonly storageProvider: StorageProvider,
    private readonly renderQueueService: RenderQueueService,
    private readonly renderEventsService: RenderEventsService,
  ) {}

  public async create(userId: string, dto: CreateRenderDto): Promise<RenderJobDto> {
    const template = templateRegistry.getById(dto.templateId);

    if (!template) {
      throw new BadRequestException(`Template "${dto.templateId}" does not exist`);
    }

    const validation = templateRegistry.validateProps(template.id, dto.inputProps);

    if (!validation.success) {
      throw new BadRequestException({
        message: 'Invalid template props',
        errors: validation.errors,
      });
    }

    const normalizedProps = toJsonObject(validation.data);

    const idempotencyKey = computeIdempotencyKey(
      userId,
      template.id,
      template.version,
      normalizedProps,
    );

    const existingJob = await this.prismaService.renderJob.findFirst({
      where: {
        userId,
        idempotencyKey,
        status: {
          in: [RENDER_STATUS.QUEUED, RENDER_STATUS.PROCESSING, RENDER_STATUS.COMPLETED],
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingJob) {
      const snapshot = await this.buildQueueMetricsSnapshot();

      return this.mapJobToDto(existingJob, snapshot);
    }

    const durationInFrames = templateRegistry.resolveDurationInFrames(template.id, validation.data);

    const durationMs = Math.round((durationInFrames / template.fps) * 1000);

    const job = await this.prismaService.renderJob.create({
      data: {
        userId,
        templateId: template.id,
        templateVersion: template.version,
        status: RENDER_STATUS.QUEUED,
        progress: 0,
        inputProps: normalizedProps,
        idempotencyKey,
        durationMs,
      },
    });

    await this.enqueueJobOrFail(job, normalizedProps);

    const snapshot = await this.buildQueueMetricsSnapshot();

    const estimate = calculateQueueEstimate(job, snapshot);

    await this.emitJobProgress(job, estimate);

    return toRenderJobDto(job, estimate, this.resolveOutputUrl(job.outputStorageKey));
  }

  public async listByUser(userId: string): Promise<RenderJobDto[]> {
    const [jobs, snapshot] = await Promise.all([
      this.prismaService.renderJob.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.buildQueueMetricsSnapshot(),
    ]);

    return jobs.map((job) => this.mapJobToDto(job, snapshot));
  }

  public async getById(userId: string, jobId: string): Promise<RenderJobDto> {
    const job = await this.prismaService.renderJob.findFirst({
      where: {
        id: jobId,
        userId,
      },
    });

    if (!job) {
      throw new NotFoundException('Render job not found');
    }

    const snapshot = await this.buildQueueMetricsSnapshot();

    return this.mapJobToDto(job, snapshot);
  }

  public async cancel(userId: string, jobId: string): Promise<RenderJobDto> {
    const job = await this.prismaService.renderJob.findFirst({
      where: {
        id: jobId,
        userId,
      },
    });

    if (!job) {
      throw new NotFoundException('Render job not found');
    }

    if (job.status === RENDER_STATUS.CANCELLED) {
      return toRenderJobDto(
        job,
        { queuePosition: null, estimatedWaitMs: null },
        this.resolveOutputUrl(job.outputStorageKey),
      );
    }

    if (job.status !== RENDER_STATUS.QUEUED && job.status !== RENDER_STATUS.PROCESSING) {
      throw new ConflictException(`Cannot cancel render job with status ${job.status}`);
    }

    const cancelledAt = new Date();

    const updateResult = await this.prismaService.renderJob.updateMany({
      where: {
        id: job.id,
        userId,
        status: {
          in: [RENDER_STATUS.QUEUED, RENDER_STATUS.PROCESSING],
        },
      },
      data: {
        status: RENDER_STATUS.CANCELLED,
        cancelledAt,
      },
    });

    if (updateResult.count === 0) {
      const latestJob = await this.prismaService.renderJob.findFirst({
        where: {
          id: job.id,
          userId,
        },
      });

      if (!latestJob) {
        throw new NotFoundException('Render job not found');
      }

      if (latestJob.status === RENDER_STATUS.CANCELLED) {
        return toRenderJobDto(
          latestJob,
          { queuePosition: null, estimatedWaitMs: null },
          this.resolveOutputUrl(latestJob.outputStorageKey),
        );
      }

      throw new ConflictException(
        `Render job transitioned to ${latestJob.status} and cannot be cancelled`,
      );
    }

    await this.renderQueueService.removeIfQueued(job.id);

    await this.renderEventsService.publishCancel({
      jobId: job.id,
      requestedAt: cancelledAt.toISOString(),
    });

    const updatedJob = await this.prismaService.renderJob.findUniqueOrThrow({
      where: { id: job.id },
    });

    const cancelledEstimate: RenderQueueEstimate = {
      queuePosition: null,
      estimatedWaitMs: null,
    };

    await this.emitJobProgress(updatedJob, cancelledEstimate);

    return toRenderJobDto(
      updatedJob,
      cancelledEstimate,
      this.resolveOutputUrl(updatedJob.outputStorageKey),
    );
  }

  public async remove(userId: string, jobId: string): Promise<void> {
    const job = await this.prismaService.renderJob.findFirst({
      where: {
        id: jobId,
        userId,
      },
    });

    if (!job) {
      throw new NotFoundException('Render job not found');
    }

    if (job.status === RENDER_STATUS.QUEUED || job.status === RENDER_STATUS.PROCESSING) {
      throw new ConflictException('Cannot delete an active render job. Cancel it first.');
    }

    const deleteResult = await this.prismaService.renderJob.deleteMany({
      where: {
        id: job.id,
        userId,
        status: {
          in: DELETABLE_RENDER_STATUSES,
        },
      },
    });

    if (deleteResult.count === 0) {
      throw new ConflictException('Render job could not be deleted because its status changed');
    }

    if (job.outputStorageKey) {
      await this.deleteStorageObjectSafe(job.outputStorageKey);
    }
  }

  public async clearHistory(userId: string): Promise<{ deletedCount: number }> {
    const historyJobs = await this.prismaService.renderJob.findMany({
      where: {
        userId,
        status: {
          in: DELETABLE_RENDER_STATUSES,
        },
      },
      select: {
        id: true,
        outputStorageKey: true,
      },
    });

    if (historyJobs.length === 0) {
      return { deletedCount: 0 };
    }

    const jobIds = historyJobs.map((job) => job.id);

    const deleteResult = await this.prismaService.renderJob.deleteMany({
      where: {
        userId,
        id: { in: jobIds },
        status: {
          in: DELETABLE_RENDER_STATUSES,
        },
      },
    });

    const storageKeys = historyJobs
      .map((job) => job.outputStorageKey)
      .filter((key): key is string => Boolean(key));

    await Promise.allSettled(storageKeys.map((key) => this.deleteStorageObjectSafe(key)));

    return { deletedCount: deleteResult.count };
  }

  private async deleteStorageObjectSafe(storageKey: string): Promise<void> {
    try {
      await this.storageProvider.delete(storageKey);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      this.logger.warn(`Failed to delete S3 object "${storageKey}": ${errorMessage}`);
    }
  }

  private async buildQueueMetricsSnapshot(): Promise<QueueMetricsSnapshot> {
    const [activeJobs, queuedJobs, recentCompleted] = await Promise.all([
      this.prismaService.renderJob.findMany({
        where: { status: RENDER_STATUS.PROCESSING },
        select: {
          durationMs: true,
          progress: true,
        },
      }),
      this.prismaService.renderJob.findMany({
        where: { status: RENDER_STATUS.QUEUED },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          durationMs: true,
        },
      }),
      this.prismaService.renderJob.findMany({
        where: {
          status: RENDER_STATUS.COMPLETED,
          renderTimeMs: { not: null },
          durationMs: { not: null },
        },
        orderBy: { completedAt: 'desc' },
        take: 20,
        select: {
          renderTimeMs: true,
          durationMs: true,
        },
      }),
    ]);

    const avgMsPerVideoSecond = this.computeAvgMsPerVideoSecond(recentCompleted);

    let activeRemainingMs = 0;

    for (const activeJob of activeJobs) {
      const totalEstimatedMs = estimateJobRenderMs(activeJob.durationMs, avgMsPerVideoSecond);

      const remainingFraction = Math.max(0, (100 - activeJob.progress) / 100);

      activeRemainingMs += totalEstimatedMs * remainingFraction;
    }

    const workerConcurrency = this.appConfigService.get('WORKER_CONCURRENCY');

    return {
      avgMsPerVideoSecond,
      workerConcurrency,
      activeRemainingMs,
      queuedJobs,
    };
  }

  private async enqueueJobOrFail(
    job: RenderJob,
    inputProps: Record<string, unknown>,
  ): Promise<void> {
    const payload: RenderQueuePayload = {
      jobId: job.id,
      userId: job.userId,
      templateId: job.templateId,
      templateVersion: job.templateVersion,
      inputProps,
    };

    try {
      await this.renderQueueService.enqueue(payload);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to enqueue render job';

      await this.prismaService.renderJob.update({
        where: { id: job.id },
        data: {
          status: RENDER_STATUS.FAILED,
          errorCode: 'QUEUE_ENQUEUE_ERROR',
          errorMessage,
          completedAt: new Date(),
        },
      });

      throw new InternalServerErrorException('Failed to enqueue render job');
    }
  }

  private async emitJobProgress(job: RenderJob, estimate: RenderQueueEstimate): Promise<void> {
    await this.renderEventsService.publishProgress({
      jobId: job.id,
      userId: job.userId,
      status: job.status,
      progress: job.progress,
      queuePosition: estimate.queuePosition,
      estimatedWaitMs: estimate.estimatedWaitMs,
      outputUrl: this.resolveOutputUrl(job.outputStorageKey),
      errorCode: job.errorCode,
      errorMessage: job.errorMessage,
      timestamp: new Date().toISOString(),
    });
  }

  private mapJobToDto(job: RenderJob, snapshot: QueueMetricsSnapshot): RenderJobDto {
    const estimate = calculateQueueEstimate(job, snapshot);

    const outputUrl = this.resolveOutputUrl(job.outputStorageKey);

    return toRenderJobDto(job, estimate, outputUrl);
  }

  private computeAvgMsPerVideoSecond(
    samples: ReadonlyArray<{
      renderTimeMs: number | null;
      durationMs: number | null;
    }>,
  ): number {
    let totalRenderMs = 0;

    let totalVideoSeconds = 0;

    for (const sample of samples) {
      if (
        sample.renderTimeMs &&
        sample.renderTimeMs > 0 &&
        sample.durationMs &&
        sample.durationMs > 0
      ) {
        totalRenderMs += sample.renderTimeMs;

        totalVideoSeconds += sample.durationMs / 1000;
      }
    }

    if (totalVideoSeconds <= 0) {
      return DEFAULT_RENDER_MS_PER_VIDEO_SECOND;
    }

    return Math.round(totalRenderMs / totalVideoSeconds);
  }

  private resolveOutputUrl(outputStorageKey: string | null): string | null {
    if (!outputStorageKey) {
      return null;
    }

    return this.storageProvider.getPublicUrl(outputStorageKey);
  }
}
