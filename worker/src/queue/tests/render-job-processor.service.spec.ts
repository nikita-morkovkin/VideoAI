import { RenderStatus } from '@videoai/database';
import { describe, expect, it, vi } from 'vitest';
import type { WorkerConfigService } from '../../config/worker-config.service';
import type { RenderJobRepository } from '../../database/render-job.repository';
import type { WorkerRedisService } from '../../redis/worker-redis.service';
import type { RemotionRenderService } from '../../remotion/remotion-render.service';
import type { StorageProvider } from '../../storage/storage.provider';
import { RenderCancelRegistryService } from '../render-cancel-registry.service';
import { RenderJobProcessorService } from '../render-job-processor.service';
import type { RenderQueueJob } from '../types/render-queue-job.type';

function createBaseJob(overrides?: Partial<RenderQueueJob>): RenderQueueJob {
  return {
    data: {
      jobId: 'job-1',
      userId: 'user-1',
      templateId: 'live-announcement',
      templateVersion: '1.0.0',
      inputProps: { title: 'Test' },
    },
    opts: { attempts: 3 },
    attemptsMade: 0,
    ...overrides,
  };
}

function createMocks() {
  const config: Pick<WorkerConfigService, 'getEnv'> = {
    getEnv: vi.fn().mockReturnValue({
      S3_PUBLIC_BASE_URL: 'http://localhost:8080/storage',
      S3_BUCKET: 'media',
    }),
  };

  const repository: Pick<
    RenderJobRepository,
    'findStateById' | 'markProcessing' | 'updateProgress' | 'markCompleted' | 'markFailed'
  > = {
    findStateById: vi.fn(),
    markProcessing: vi.fn(),
    updateProgress: vi.fn(),
    markCompleted: vi.fn(),
    markFailed: vi.fn(),
  };

  const redis: Pick<WorkerRedisService, 'publishProgress'> = {
    publishProgress: vi.fn().mockResolvedValue(undefined),
  };

  const storage: Pick<StorageProvider, 'uploadRenderFile' | 'destroy'> = {
    uploadRenderFile: vi.fn(),
    destroy: vi.fn(),
  };

  const renderer: Pick<RemotionRenderService, 'renderVideo'> = {
    renderVideo: vi.fn(),
  };

  const cancelRegistry = new RenderCancelRegistryService();

  const processor = new RenderJobProcessorService(
    config as WorkerConfigService,
    repository as RenderJobRepository,
    redis as WorkerRedisService,
    storage as StorageProvider,
    renderer as RemotionRenderService,
    cancelRegistry,
  );

  return { processor, repository, redis, storage, renderer, cancelRegistry };
}

describe('RenderJobProcessorService', () => {
  it('skips job that is already cancelled in database', async () => {
    const { processor, repository, renderer } = createMocks();

    vi.mocked(repository.findStateById).mockResolvedValue({
      id: 'job-1',
      status: RenderStatus.CANCELLED,
      attempts: 0,
    });

    await processor.process(createBaseJob());

    expect(repository.markProcessing).not.toHaveBeenCalled();
    expect(renderer.renderVideo).not.toHaveBeenCalled();
  });

  it('renders, uploads to S3, marks completed and publishes outputUrl', async () => {
    const { processor, repository, redis, storage, renderer } = createMocks();

    vi.mocked(repository.findStateById)
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.QUEUED,
        attempts: 0,
      })
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.PROCESSING,
        attempts: 1,
      });
    vi.mocked(repository.markProcessing).mockResolvedValue(true);
    vi.mocked(renderer.renderVideo).mockResolvedValue({
      outputPath: '/tmp/job-1.mp4',
      durationMs: 15000,
    });
    vi.mocked(storage.uploadRenderFile).mockResolvedValue({
      storageKey: 'renders/user-1/job-1.mp4',
      sizeBytes: 2048000,
    });
    vi.mocked(repository.markCompleted).mockResolvedValue(true);

    await processor.process(createBaseJob());

    expect(storage.uploadRenderFile).toHaveBeenCalledWith(
      'renders/user-1/job-1.mp4',
      '/tmp/job-1.mp4',
    );
    expect(repository.markCompleted).toHaveBeenCalledWith(
      expect.objectContaining({
        jobId: 'job-1',
        outputStorageKey: 'renders/user-1/job-1.mp4',
        outputSizeBytes: 2048000,
        durationMs: 15000,
      }),
    );
    expect(redis.publishProgress).toHaveBeenLastCalledWith(
      expect.objectContaining({
        jobId: 'job-1',
        status: RenderStatus.COMPLETED,
        progress: 100,
        outputUrl: 'http://localhost:8080/storage/media/renders/user-1/job-1.mp4',
      }),
    );
  });

  it('does not mark job as failed when cancelled mid-render', async () => {
    const { processor, repository, renderer, cancelRegistry } = createMocks();

    vi.mocked(repository.findStateById)
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.QUEUED,
        attempts: 0,
      })
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.CANCELLED,
        attempts: 1,
      });
    vi.mocked(repository.markProcessing).mockResolvedValue(true);
    vi.mocked(renderer.renderVideo).mockImplementation(async ({ jobId }) => {
      cancelRegistry.cancel(jobId);
      throw new Error('Render cancelled');
    });

    await expect(processor.process(createBaseJob())).resolves.toBeUndefined();
    expect(repository.markFailed).not.toHaveBeenCalled();
  });

  it('rethrows error on worker shutdown so BullMQ can retry the job', async () => {
    const { processor, repository, renderer, cancelRegistry } = createMocks();

    vi.mocked(repository.findStateById)
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.QUEUED,
        attempts: 0,
      })
      .mockResolvedValueOnce({
        id: 'job-1',
        status: RenderStatus.PROCESSING,
        attempts: 1,
      });
    vi.mocked(repository.markProcessing).mockResolvedValue(true);
    vi.mocked(renderer.renderVideo).mockImplementation(async () => {
      cancelRegistry.cancelAll();
      throw new Error('Render cancelled');
    });

    await expect(processor.process(createBaseJob())).rejects.toThrow('Render cancelled');
    expect(repository.markFailed).not.toHaveBeenCalled();
  });

  it('marks job as failed on final attempt and publishes error event', async () => {
    const { processor, repository, redis, renderer } = createMocks();

    vi.mocked(repository.findStateById).mockResolvedValue({
      id: 'job-1',
      status: RenderStatus.QUEUED,
      attempts: 2,
    });
    vi.mocked(repository.markProcessing).mockResolvedValue(true);
    vi.mocked(renderer.renderVideo).mockRejectedValue(new Error('Chromium crashed'));

    const finalAttemptJob = createBaseJob({
      opts: { attempts: 3 },
      attemptsMade: 2,
    });

    await expect(processor.process(finalAttemptJob)).rejects.toThrow('Chromium crashed');
    expect(repository.markFailed).toHaveBeenCalledWith({
      jobId: 'job-1',
      errorCode: 'RENDER_FAILED',
      errorMessage: 'Chromium crashed',
    });
    expect(redis.publishProgress).toHaveBeenLastCalledWith(
      expect.objectContaining({
        jobId: 'job-1',
        status: RenderStatus.FAILED,
        errorCode: 'RENDER_FAILED',
        errorMessage: 'Chromium crashed',
      }),
    );
  });
});
