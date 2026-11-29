export interface RenderVideoParams {
  jobId: string;
  templateId: string;
  inputProps: Record<string, unknown>;
  outputPath: string;
  abortSignal: AbortSignal;
  onProgress: (progressPercent: number) => void;
}
