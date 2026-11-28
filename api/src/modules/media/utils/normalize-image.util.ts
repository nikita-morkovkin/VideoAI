import { BadRequestException } from '@nestjs/common';
import { MEDIA_LIMITS } from '@videoai/shared';
import sharp from 'sharp';
import type { ProcessedMedia } from '../types/processed-media.type';

export async function normalizeImage(buffer: Buffer, mimeType: string): Promise<ProcessedMedia> {
  try {
    const pipeline = sharp(buffer).rotate().resize({
      width: MEDIA_LIMITS.NORMALIZED_IMAGE_MAX_WIDTH,
      height: MEDIA_LIMITS.NORMALIZED_IMAGE_MAX_HEIGHT,
      fit: 'inside',
      withoutEnlargement: true,
    });

    if (mimeType === 'image/jpeg') {
      pipeline.jpeg({
        quality: MEDIA_LIMITS.NORMALIZED_IMAGE_QUALITY,
        mozjpeg: true,
      });
    } else if (mimeType === 'image/webp') {
      pipeline.webp({
        quality: MEDIA_LIMITS.NORMALIZED_IMAGE_QUALITY,
      });
    } else if (mimeType === 'image/png') {
      pipeline.png({
        compressionLevel: 8,
      });
    }

    const { data, info } = await pipeline.toBuffer({
      resolveWithObject: true,
    });

    return {
      buffer: data,
      mimeType,
      sizeBytes: info.size,
      width: info.width,
      height: info.height,
      durationMs: null,
    };
  } catch {
    throw new BadRequestException('Invalid or corrupted image file');
  }
}
