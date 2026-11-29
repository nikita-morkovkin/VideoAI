import { makeCancelSignal, renderMedia, selectComposition } from '@remotion/renderer';
import type { WorkerConfigService } from '../config/worker-config.service';
import type { RemotionBundleService } from './remotion-bundle.service';
import type { RenderVideoParams } from './types/render-video-params.type';
import type { RenderVideoResult } from './types/render-video-result.type';
import { rewriteMediaUrls } from './utils/rewrite-media-urls.util';

export class RemotionRenderService {
  private readonly config: WorkerConfigService;
  private readonly bundleService: RemotionBundleService;

  public constructor(config: WorkerConfigService, bundleService: RemotionBundleService) {
    this.config = config;
    this.bundleService = bundleService;
  }

  public async renderVideo(params: RenderVideoParams): Promise<RenderVideoResult> {
    if (params.abortSignal.aborted) {
      throw this.createAbortError();
    }

    const env = this.config.getEnv();
    const serveUrl = await this.bundleService.getServeUrl();
    const resolvedInputProps = this.resolveInputProps(params.inputProps);

    const composition = await selectComposition({
      serveUrl,
      id: params.templateId,
      inputProps: resolvedInputProps,
      ...(env.REMOTION_BROWSER_EXECUTABLE
        ? { browserExecutable: env.REMOTION_BROWSER_EXECUTABLE }
        : {}),
    });

    if (params.abortSignal.aborted) {
      throw this.createAbortError();
    }

    const { cancelSignal, cancel } = makeCancelSignal();
    const onAbort = (): void => {
      cancel();
    };

    params.abortSignal.addEventListener('abort', onAbort, { once: true });

    try {
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        outputLocation: params.outputPath,
        inputProps: resolvedInputProps,
        cancelSignal,
        ...(env.REMOTION_CONCURRENCY ? { concurrency: env.REMOTION_CONCURRENCY } : {}),
        ...(env.REMOTION_BROWSER_EXECUTABLE
          ? { browserExecutable: env.REMOTION_BROWSER_EXECUTABLE }
          : {}),
        ...(env.REMOTION_GL ? { chromiumOptions: { gl: env.REMOTION_GL } } : {}),
        onProgress: ({ progress }) => {
          params.onProgress(Math.round(progress * 100));
        },
      });
    } finally {
      params.abortSignal.removeEventListener('abort', onAbort);
    }

    const durationMs = Math.round((composition.durationInFrames / composition.fps) * 1000);

    return {
      outputPath: params.outputPath,
      durationMs,
    };
  }

  private resolveInputProps(inputProps: Record<string, unknown>): Record<string, unknown> {
    const env = this.config.getEnv();

    if (!env.MEDIA_INTERNAL_BASE_URL) {
      return inputProps;
    }

    return rewriteMediaUrls(inputProps, env.S3_PUBLIC_BASE_URL, env.MEDIA_INTERNAL_BASE_URL);
  }

  private createAbortError(): Error {
    const error = new Error('Render cancelled by user');

    error.name = 'AbortError';

    return error;
  }
}
