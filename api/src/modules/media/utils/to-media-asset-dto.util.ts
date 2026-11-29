import type { MediaAsset } from '@videoai/database';
import type { MediaAssetDto } from '@videoai/shared';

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
