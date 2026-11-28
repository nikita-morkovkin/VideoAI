import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { RenderCancelSignal, RenderProgressEvent, RenderQueuePayload } from '@videoai/shared';
import { RENDER_STATUS } from '@videoai/shared';
import { templateRegistry } from '@videoai/templates';
import type { RenderJob } from '../../../../generated/prisma/client';
import { AppConfigService } from '../../../core/config/app-config.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { StorageProvider } from '../../storage/storage.provider';
import { RenderEventsService } from '../render-events.service';
import { RenderQueueService } from '../render-queue.service';
import { RendersService } from '../renders.service';
import { computeIdempotencyKey, isPlainRecord, toJsonObject } from '../utils';

function isUnknownArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

function createRenderJobRecord(overrides: Partial<RenderJob> = {}): RenderJob {
  const now = new Date('2026-11-28T10:00:00.000Z');

  return {
    id: 'job-1',
    userId: 'user-1',
    templateId: 'live-announcement',
    templateVersion: '1.0.0',
    status: RENDER_STATUS.QUEUED,
    progress: 0,
    inputProps: {},
    idempotencyKey: 'idem-key-1',
    outputStorageKey: null,
    outputSizeBytes: null,
    durationMs: 15000,
    renderTimeMs: null,
    attempts: 0,
    errorCode: null,
    errorMessage: null,
    startedAt: null,
    completedAt: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('RendersService', () => {
  const liveTemplate = templateRegistry.getOrThrow('live-announcement');

  let rendersService: RendersService;
  let findFirstMock: jest.Mock<Promise<RenderJob | null>, [unknown]>;
  let findUniqueOrThrowMock: jest.Mock<Promise<RenderJob>, [unknown]>;
  let findManyMock: jest.Mock<
    Promise<RenderJob[]>,
    [{ where?: { userId?: string; status?: string } }]
  >;
  let createMock: jest.Mock<
    Promise<RenderJob>,
    [
      {
        data: {
          userId: string;
          templateId: string;
          templateVersion: string;
          status: RenderJob['status'];
          progress: number;
          inputProps: Record<string, unknown>;
          idempotencyKey: string;
          durationMs: number;
        };
      },
    ]
  >;
  let updateMock: jest.Mock<Promise<RenderJob>, [unknown]>;
  let updateManyMock: jest.Mock<Promise<{ count: number }>, [unknown]>;
  let enqueueMock: jest.Mock<Promise<void>, [RenderQueuePayload]>;
  let removeIfQueuedMock: jest.Mock<Promise<boolean>, [string]>;
  let publishProgressMock: jest.Mock<Promise<void>, [RenderProgressEvent]>;
  let publishCancelMock: jest.Mock<Promise<void>, [RenderCancelSignal]>;

  beforeEach(async () => {
    findFirstMock = jest.fn<Promise<RenderJob | null>, [unknown]>(() => Promise.resolve(null));

    findUniqueOrThrowMock = jest.fn<Promise<RenderJob>, [unknown]>(() =>
      Promise.resolve(createRenderJobRecord()),
    );

    findManyMock = jest.fn<
      Promise<RenderJob[]>,
      [{ where?: { userId?: string; status?: string } }]
    >(() => Promise.resolve([]));

    createMock = jest.fn(
      (args: {
        data: {
          userId: string;
          templateId: string;
          templateVersion: string;
          status: RenderJob['status'];
          progress: number;
          inputProps: Record<string, unknown>;
          idempotencyKey: string;
          durationMs: number;
        };
      }): Promise<RenderJob> =>
        Promise.resolve(
          createRenderJobRecord({
            id: 'job-created',
            userId: args.data.userId,
            templateId: args.data.templateId,
            templateVersion: args.data.templateVersion,
            status: args.data.status,
            progress: args.data.progress,
            inputProps: toJsonObject(args.data.inputProps),
            idempotencyKey: args.data.idempotencyKey,
            durationMs: args.data.durationMs,
          }),
        ),
    );

    updateMock = jest.fn<Promise<RenderJob>, [unknown]>(() =>
      Promise.resolve(createRenderJobRecord({ status: RENDER_STATUS.FAILED })),
    );

    updateManyMock = jest.fn<Promise<{ count: number }>, [unknown]>(() =>
      Promise.resolve({ count: 1 }),
    );

    enqueueMock = jest.fn<Promise<void>, [RenderQueuePayload]>(() => Promise.resolve());
    removeIfQueuedMock = jest.fn<Promise<boolean>, [string]>(() => Promise.resolve(true));
    publishProgressMock = jest.fn<Promise<void>, [RenderProgressEvent]>(() => Promise.resolve());
    publishCancelMock = jest.fn<Promise<void>, [RenderCancelSignal]>(() => Promise.resolve());

    const moduleRef = await Test.createTestingModule({
      providers: [
        RendersService,
        {
          provide: PrismaService,
          useValue: {
            renderJob: {
              findFirst: findFirstMock,
              findUniqueOrThrow: findUniqueOrThrowMock,
              findMany: findManyMock,
              create: createMock,
              update: updateMock,
              updateMany: updateManyMock,
            },
          },
        },
        {
          provide: AppConfigService,
          useValue: {
            get: jest.fn(() => 2),
          },
        },
        {
          provide: StorageProvider,
          useValue: {
            getPublicUrl: jest.fn(
              (key: string): string => `http://localhost:8080/storage/media/${key}`,
            ),
          },
        },
        {
          provide: RenderQueueService,
          useValue: {
            enqueue: enqueueMock,
            removeIfQueued: removeIfQueuedMock,
          },
        },
        {
          provide: RenderEventsService,
          useValue: {
            publishProgress: publishProgressMock,
            publishCancel: publishCancelMock,
          },
        },
      ],
    }).compile();

    rendersService = moduleRef.get(RendersService);
  });

  it('throws BadRequestException for an unknown templateId', async () => {
    await expect(
      rendersService.create('user-1', {
        templateId: 'non-existent-template',
        inputProps: {},
      }),
    ).rejects.toThrow(BadRequestException);

    expect(createMock).not.toHaveBeenCalled();
  });

  it('throws BadRequestException when all scenes are disabled', async () => {
    const rawScenes = liveTemplate.defaultProps.scenes;

    const disabledScenes = isUnknownArray(rawScenes)
      ? rawScenes.map((scene) => (isPlainRecord(scene) ? { ...scene, enabled: false } : scene))
      : [];

    await expect(
      rendersService.create('user-1', {
        templateId: liveTemplate.id,
        inputProps: {
          ...liveTemplate.defaultProps,
          scenes: disabledScenes,
        },
      }),
    ).rejects.toThrow(BadRequestException);

    expect(enqueueMock).not.toHaveBeenCalled();
  });

  it('creates job, enqueues render, emits progress, and returns queue estimate', async () => {
    const queuedRecord = createRenderJobRecord({
      id: 'job-created',
      status: RENDER_STATUS.QUEUED,
      durationMs: 15000,
    });

    findManyMock.mockImplementation((args) => {
      if (args.where?.status === RENDER_STATUS.QUEUED) {
        return Promise.resolve([queuedRecord]);
      }

      return Promise.resolve([]);
    });

    const result = await rendersService.create('user-1', {
      templateId: liveTemplate.id,
      inputProps: liveTemplate.defaultProps,
    });

    expect(result.id).toBe('job-created');
    expect(result.status).toBe(RENDER_STATUS.QUEUED);
    expect(result.queuePosition).toBe(1);
    expect(result.estimatedWaitMs).toBeGreaterThan(0);
    expect(enqueueMock).toHaveBeenCalledTimes(1);
    expect(publishProgressMock).toHaveBeenCalledTimes(1);
  });

  it('returns existing job for identical props regardless of object key order', async () => {
    const reversedKeyProps: Record<string, unknown> = Object.fromEntries(
      Object.entries(liveTemplate.defaultProps).reverse(),
    );

    const existingJob = createRenderJobRecord({
      id: 'job-existing',
      status: RENDER_STATUS.PROCESSING,
      progress: 40,
    });

    findFirstMock.mockResolvedValueOnce(existingJob);

    const result = await rendersService.create('user-1', {
      templateId: liveTemplate.id,
      inputProps: reversedKeyProps,
    });

    expect(result.id).toBe('job-existing');
    expect(result.queuePosition).toBe(0);
    expect(createMock).not.toHaveBeenCalled();
    expect(enqueueMock).not.toHaveBeenCalled();

    const keyFromNormal = computeIdempotencyKey(
      'user-1',
      liveTemplate.id,
      liveTemplate.version,
      toJsonObject(liveTemplate.defaultProps),
    );

    const keyFromReversed = computeIdempotencyKey(
      'user-1',
      liveTemplate.id,
      liveTemplate.version,
      toJsonObject(reversedKeyProps),
    );

    expect(keyFromReversed).toBe(keyFromNormal);
  });

  it('produces a different idempotency key when scene order changes', () => {
    const rawScenes = liveTemplate.defaultProps.scenes;

    const reorderedScenes = isUnknownArray(rawScenes) ? [...rawScenes].reverse() : [];

    const originalKey = computeIdempotencyKey(
      'user-1',
      liveTemplate.id,
      liveTemplate.version,
      toJsonObject(liveTemplate.defaultProps),
    );

    const reorderedKey = computeIdempotencyKey(
      'user-1',
      liveTemplate.id,
      liveTemplate.version,
      toJsonObject({
        ...liveTemplate.defaultProps,
        scenes: reorderedScenes,
      }),
    );

    expect(reorderedKey).not.toBe(originalKey);
  });

  it('marks job as FAILED when queue enqueue throws', async () => {
    enqueueMock.mockRejectedValueOnce(new Error('Redis connection lost'));

    await expect(
      rendersService.create('user-1', {
        templateId: liveTemplate.id,
        inputProps: liveTemplate.defaultProps,
      }),
    ).rejects.toThrow(InternalServerErrorException);

    expect(updateMock).toHaveBeenCalledTimes(1);
  });

  it('cancels an active job, removes from queue, and publishes cancel signal', async () => {
    const activeJob = createRenderJobRecord({
      id: 'job-active',
      status: RENDER_STATUS.PROCESSING,
      progress: 55,
    });

    const cancelledJob = createRenderJobRecord({
      id: 'job-active',
      status: RENDER_STATUS.CANCELLED,
      progress: 55,
      cancelledAt: new Date('2026-11-28T10:05:00.000Z'),
    });

    findFirstMock.mockResolvedValueOnce(activeJob);

    findUniqueOrThrowMock.mockResolvedValueOnce(cancelledJob);

    const result = await rendersService.cancel('user-1', 'job-active');

    expect(result.status).toBe(RENDER_STATUS.CANCELLED);
    expect(result.queuePosition).toBeNull();
    expect(removeIfQueuedMock).toHaveBeenCalledWith('job-active');
    expect(publishCancelMock).toHaveBeenCalledTimes(1);
    expect(publishCancelMock.mock.calls[0]?.[0].jobId).toBe('job-active');
    expect(publishProgressMock).toHaveBeenCalledTimes(1);
  });

  it('returns job idempotently when already cancelled', async () => {
    const cancelledJob = createRenderJobRecord({
      id: 'job-cancelled',
      status: RENDER_STATUS.CANCELLED,
      cancelledAt: new Date('2026-11-28T10:05:00.000Z'),
    });

    findFirstMock.mockResolvedValueOnce(cancelledJob);

    const result = await rendersService.cancel('user-1', 'job-cancelled');

    expect(result.status).toBe(RENDER_STATUS.CANCELLED);
    expect(updateManyMock).not.toHaveBeenCalled();
    expect(publishCancelMock).not.toHaveBeenCalled();
  });

  it('throws ConflictException when attempting to cancel a completed job', async () => {
    const completedJob = createRenderJobRecord({
      id: 'job-done',
      status: RENDER_STATUS.COMPLETED,
      progress: 100,
    });

    findFirstMock.mockResolvedValueOnce(completedJob);

    await expect(rendersService.cancel('user-1', 'job-done')).rejects.toThrow(ConflictException);

    expect(publishCancelMock).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when cancelling unknown job', async () => {
    findFirstMock.mockResolvedValueOnce(null);

    await expect(rendersService.cancel('user-1', 'missing-job')).rejects.toThrow(NotFoundException);
  });

  it('calculates queuePosition and increasing estimatedWaitMs across queued jobs', async () => {
    const activeJob = createRenderJobRecord({
      id: 'job-0',
      status: RENDER_STATUS.PROCESSING,
      progress: 50,
      durationMs: 15000,
    });

    const firstQueued = createRenderJobRecord({
      id: 'job-1',
      status: RENDER_STATUS.QUEUED,
      durationMs: 15000,
    });

    const secondQueued = createRenderJobRecord({
      id: 'job-2',
      status: RENDER_STATUS.QUEUED,
      durationMs: 30000,
    });

    findManyMock.mockImplementation((args) => {
      if (args.where?.userId) {
        return Promise.resolve([secondQueued, firstQueued, activeJob]);
      }

      if (args.where?.status === RENDER_STATUS.PROCESSING) {
        return Promise.resolve([activeJob]);
      }

      if (args.where?.status === RENDER_STATUS.QUEUED) {
        return Promise.resolve([firstQueued, secondQueued]);
      }

      return Promise.resolve([]);
    });

    const jobs = await rendersService.listByUser('user-1');
    const byId = new Map(jobs.map((job) => [job.id, job]));

    expect(byId.get('job-0')?.queuePosition).toBe(0);
    expect(byId.get('job-1')?.queuePosition).toBe(1);
    expect(byId.get('job-2')?.queuePosition).toBe(2);

    const wait1 = byId.get('job-1')?.estimatedWaitMs ?? 0;
    const wait2 = byId.get('job-2')?.estimatedWaitMs ?? 0;

    expect(wait2).toBeGreaterThan(wait1);
  });
});
