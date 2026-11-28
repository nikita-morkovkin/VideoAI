export interface QueueMetricsSnapshot {
  avgMsPerVideoSecond: number;
  workerConcurrency: number;
  activeRemainingMs: number;
  queuedJobs: ReadonlyArray<{
    id: string;
    durationMs: number | null;
  }>;
}
