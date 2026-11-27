import type { MediaType } from '../constants/media.constants';

export interface MediaAssetDto {
  id: string;
  type: MediaType;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  createdAt: string;
}
