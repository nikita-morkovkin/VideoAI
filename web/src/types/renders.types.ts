import type { RenderJobDto } from '@videoai/shared';

export type ClearRenderHistoryResponse = {
  deletedCount: number;
};

export type UseRendersQueueResult = {
  jobs: RenderJobDto[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSseConnected: boolean;
  error: string | null;
  cancellingIds: string[];
  deletingIds: string[];
  isClearingHistory: boolean;
  refreshJobs: () => Promise<void>;
  cancelJob: (jobId: string) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  clearHistory: () => Promise<boolean>;
};
