import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { MediaAssetDto, MediaType } from '@videoai/shared';
import { MEDIA_TYPE } from '@videoai/shared';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../core/prisma/prisma.service';
import { StorageProvider } from '../storage/storage.provider';
import type { ProcessedMedia } from './types/processed-media.type';
import {
  computeSha256,
  detectMediaType,
  extractAudioDuration,
  getFileExtension,
  getMaxSizeBytes,
  normalizeImage,
  toMediaAssetDto,
} from './utils';

@Injectable()
export class MediaService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly storageProvider: StorageProvider,
  ) {}

  public async upload(
    userId: string,
    file: Express.Multer.File | undefined,
  ): Promise<MediaAssetDto> {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException('File is required');
    }

    const mediaType = detectMediaType(file.mimetype);

    if (!mediaType) {
      throw new BadRequestException(`Unsupported media type: ${file.mimetype}`);
    }

    this.validateFileSize(mediaType, file.size);

    const processed = await this.processFile(mediaType, file);

    const sha256 = computeSha256(processed.buffer);

    const existingAsset = await this.prismaService.mediaAsset.findFirst({
      where: {
        userId,
        sha256,
      },
    });

    if (existingAsset) {
      const existingUrl = this.storageProvider.getPublicUrl(existingAsset.storageKey);

      return toMediaAssetDto(existingAsset, existingUrl);
    }

    const storageKey = this.buildStorageKey(userId, processed.mimeType);

    const uploadResult = await this.storageProvider.upload({
      key: storageKey,
      body: processed.buffer,
      contentType: processed.mimeType,
    });

    const originalName = file.originalname.trim() || 'unnamed';

    const asset = await this.prismaService.mediaAsset.create({
      data: {
        userId,
        type: mediaType,
        originalName,
        storageKey: uploadResult.key,
        mimeType: processed.mimeType,
        sizeBytes: processed.sizeBytes,
        width: processed.width,
        height: processed.height,
        durationMs: processed.durationMs,
        sha256,
      },
    });

    return toMediaAssetDto(asset, uploadResult.publicUrl);
  }

  public async listByUser(userId: string): Promise<MediaAssetDto[]> {
    const assets = await this.prismaService.mediaAsset.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return assets.map((asset) => {
      const publicUrl = this.storageProvider.getPublicUrl(asset.storageKey);

      return toMediaAssetDto(asset, publicUrl);
    });
  }

  public async delete(userId: string, assetId: string): Promise<void> {
    const asset = await this.prismaService.mediaAsset.findFirst({
      where: {
        id: assetId,
        userId,
      },
    });

    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    await this.prismaService.mediaAsset.delete({
      where: { id: asset.id },
    });

    await this.storageProvider.delete(asset.storageKey);
  }

  private async processFile(
    mediaType: MediaType,
    file: Express.Multer.File,
  ): Promise<ProcessedMedia> {
    if (mediaType === MEDIA_TYPE.IMAGE) {
      return normalizeImage(file.buffer, file.mimetype);
    }

    if (mediaType === MEDIA_TYPE.AUDIO) {
      const durationMs = await extractAudioDuration(file.buffer, file.mimetype);

      return {
        buffer: file.buffer,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        width: null,
        height: null,
        durationMs,
      };
    }

    return {
      buffer: file.buffer,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      width: null,
      height: null,
      durationMs: null,
    };
  }

  private validateFileSize(mediaType: MediaType, sizeBytes: number): void {
    const maxSizeBytes = getMaxSizeBytes(mediaType);

    if (sizeBytes > maxSizeBytes) {
      const maxSizeMb = Math.round(maxSizeBytes / (1024 * 1024));

      throw new PayloadTooLargeException(
        `File size exceeds maximum allowed limit of ${maxSizeMb} MB for ${mediaType}`,
      );
    }
  }

  private buildStorageKey(userId: string, mimeType: string): string {
    const extension = getFileExtension(mimeType);

    return `uploads/${userId}/${randomUUID()}.${extension}`;
  }
}
