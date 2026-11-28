import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { AppConfigService } from '../../core/config/app-config.service';
import { StorageProvider } from './storage.provider';
import type { StorageUploadParams } from './types/storage-upload-params.type';
import type { StorageUploadResult } from './types/storage-upload-result.type';
import { buildPublicUrl } from './utils/build-public-url.util';

@Injectable()
export class S3StorageService extends StorageProvider implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  public constructor(private readonly appConfigService: AppConfigService) {
    super();

    const endpoint = this.appConfigService.get('S3_ENDPOINT');
    const region = this.appConfigService.get('S3_REGION');
    const accessKeyId = this.appConfigService.get('S3_ACCESS_KEY');
    const secretAccessKey = this.appConfigService.get('S3_SECRET_KEY');

    this.bucket = this.appConfigService.get('S3_BUCKET');
    this.publicBaseUrl = this.appConfigService.get('S3_PUBLIC_BASE_URL');
    this.client = new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  public async onModuleInit(): Promise<void> {
    await this.ensureBucketExists();
  }

  public async upload(params: StorageUploadParams): Promise<StorageUploadResult> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    });

    await this.client.send(command);

    const publicUrl = this.getPublicUrl(params.key);

    return {
      key: params.key,
      publicUrl,
    };
  }

  public async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.client.send(command);
  }

  public onModuleDestroy(): void {
    this.client.destroy();
  }

  public getPublicUrl(key: string): string {
    return buildPublicUrl(this.publicBaseUrl, this.bucket, key);
  }

  private async ensureBucketExists(): Promise<void> {
    try {
      const headCommand = new HeadBucketCommand({
        Bucket: this.bucket,
      });

      await this.client.send(headCommand);

      this.logger.log(`S3 bucket "${this.bucket}" is ready`);
    } catch (error: unknown) {
      if (!this.isBucketMissingError(error)) {
        throw error;
      }

      try {
        const createCommand = new CreateBucketCommand({
          Bucket: this.bucket,
        });

        await this.client.send(createCommand);

        this.logger.log(`Created S3 bucket "${this.bucket}"`);
      } catch (createError: unknown) {
        if (!this.isBucketAlreadyExistsError(createError)) {
          throw createError;
        }
      }
    }
  }

  private isBucketMissingError(error: unknown): boolean {
    if (!(error instanceof S3ServiceException)) {
      return false;
    }

    const statusCode = error.$metadata.httpStatusCode;

    return statusCode === 404 || error.name === 'NotFound' || error.name === 'NoSuchBucket';
  }

  private isBucketAlreadyExistsError(error: unknown): boolean {
    if (!(error instanceof S3ServiceException)) {
      return false;
    }

    const statusCode = error.$metadata.httpStatusCode;

    return (
      statusCode === 409 ||
      error.name === 'BucketAlreadyExists' ||
      error.name === 'BucketAlreadyOwnedByYou'
    );
  }
}
