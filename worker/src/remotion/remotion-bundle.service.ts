import { bundle } from '@remotion/bundler';
import path from 'path';
import type { WorkerConfigService } from '../config/worker-config.service';

export class RemotionBundleService {
  private readonly config: WorkerConfigService;
  private serveUrl: string | null = null;
  private bundlePromise: Promise<string> | null = null;

  public constructor(config: WorkerConfigService) {
    this.config = config;
  }

  public async getServeUrl(): Promise<string> {
    if (this.serveUrl !== null) {
      return this.serveUrl;
    }

    if (this.bundlePromise === null) {
      this.bundlePromise = this.createBundle();
    }

    try {
      this.serveUrl = await this.bundlePromise;

      return this.serveUrl;
    } catch (error) {
      this.bundlePromise = null;
      throw error;
    }
  }

  private async createBundle(): Promise<string> {
    const entryPoint = this.resolveEntryPoint();

    return bundle({
      entryPoint,
    });
  }

  private resolveEntryPoint(): string {
    const customPath = this.config.getEnv().REMOTION_ENTRY_PATH;

    if (customPath) {
      return path.resolve(process.cwd(), customPath);
    }

    return path.resolve(__dirname, '../../../templates/src/remotion-entry.ts');
  }
}
