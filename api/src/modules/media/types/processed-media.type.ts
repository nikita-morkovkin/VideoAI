export interface ProcessedMedia {
  buffer: Buffer;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  durationMs: number | null;
}
