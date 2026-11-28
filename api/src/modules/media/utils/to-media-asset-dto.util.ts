import type { MediaAssetDto } from '@videoai/shared';
import type { MediaAsset } from '../../../../generated/prisma/client';

export function toMediaAssetDto(asset: MediaAsset, publicUrl: string): MediaAssetDto {
  return {
    id: asset.id,
    type: asset.type,
    originalName: asset.originalName,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    url: publicUrl,
    width: asset.width,
    height: asset.height,
    durationMs: asset.durationMs,
    createdAt: asset.createdAt.toISOString(),
  };
}
