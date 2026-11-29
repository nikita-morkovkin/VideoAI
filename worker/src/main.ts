import { WorkerConfigService } from './config/worker-config.service';
import { DatabaseService } from './database/database.service';
import { RenderJobRepository } from './database/render-job.repository';
import { RenderCancelRegistryService } from './queue/render-cancel-registry.service';
import { RenderJobProcessorService } from './queue/render-job-processor.service';
import { RenderQueueWorkerService } from './queue/render-queue-worker.service';
import { WorkerRedisService } from './redis/worker-redis.service';
import { RemotionBundleService } from './remotion/remotion-bundle.service';
import { RemotionRenderService } from './remotion/remotion-render.service';
import { S3StorageService } from './storage/s3-storage.service';

async function bootstrap(): Promise<void> {
  const config = new WorkerConfigService();
  const database = new DatabaseService(config);
  const repository = new RenderJobRepository(database);
  const redis = new WorkerRedisService(config);
  const storage = new S3StorageService(config);
  const bundleService = new RemotionBundleService(config);
  const renderService = new RemotionRenderService(config, bundleService);
  const cancelRegistry = new RenderCancelRegistryService();
  const processor = new RenderJobProcessorService(
    config,
    repository,
    redis,
    storage,
    renderService,
    cancelRegistry,
  );
  const queueWorker = new RenderQueueWorkerService(config, processor);

  await database.connect();
  await database.ping();
  await redis.ping();

  console.log('[worker] Database and Redis connections established');
  console.log('[worker] Building Remotion bundle...');

  await bundleService.getServeUrl();

  console.log('[worker] Remotion bundle ready');

  await redis.subscribeToCancel((signal) => {
    const cancelled = cancelRegistry.cancel(signal.jobId);

    if (cancelled) {
      console.log(`[worker] Cancelled active render job ${signal.jobId}`);
    }
  });

  queueWorker.start();

  const concurrency = config.getEnv().WORKER_CONCURRENCY;

  console.log(`[worker] Listening for render jobs (concurrency: ${concurrency})`);

  let isShuttingDown = false;

  const shutdown = async (signalName: string): Promise<void> => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;

    console.log(`[worker] Received ${signalName}, shutting down gracefully...`);

    cancelRegistry.cancelAll();

    await queueWorker.close();

    await Promise.allSettled([redis.close(), database.close()]);

    storage.destroy();
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void bootstrap().catch((error: unknown) => {
  console.error('[worker] Fatal startup error:', error);
  process.exit(1);
});
