export interface CompleteRenderJobParams {
  jobId: string;
  outputStorageKey: string;
  outputSizeBytes: number;
  renderTimeMs: number;
  durationMs: number | null;
}
