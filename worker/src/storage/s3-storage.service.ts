import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import type { WorkerConfigService } from '../config/worker-config.service';
import { StorageProvider } from './storage.provider';
import type { UploadRenderResult } from './types/upload-render-result.type';

export class S3StorageService extends StorageProvider {
  private readonly client: S3Client;
  private readonly bucket: string;

  public constructor(config: WorkerConfigService) {
    super();

    const env = config.getEnv();

    this.bucket = env.S3_BUCKET;
    this.client = new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY,
        secretAccessKey: env.S3_SECRET_KEY,
      },
    });
  }

  public async uploadRenderFile(storageKey: string, filePath: string): Promise<UploadRenderResult> {
    const fileStats = await stat(filePath);
    const bodyStream = createReadStream(filePath);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: bodyStream,
        ContentType: 'video/mp4',
        ContentLength: fileStats.size,
      }),
    );

    return {
      storageKey,
      sizeBytes: fileStats.size,
    };
  }

  public destroy(): void {
    this.client.destroy();
  }
}
