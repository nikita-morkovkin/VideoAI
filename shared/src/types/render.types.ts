import type { RenderStatus } from '../constants/render-status.constants';

export interface CreateRenderRequestDto {
  templateId: string;
  inputProps: Record<string, unknown>;
}

export interface RenderJobDto {
  id: string;
  templateId: string;
  templateVersion: string;
  status: RenderStatus;
  progress: number;
  queuePosition: number | null;
  estimatedWaitMs: number | null;
  inputProps: Record<string, unknown>;
  outputUrl: string | null;
  outputSizeBytes: number | null;
  durationMs: number | null;
  renderTimeMs: number | null;
  attempts: number;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
}

export interface RenderQueuePayload {
  jobId: string;
  userId: string;
  templateId: string;
  templateVersion: string;
  inputProps: Record<string, unknown>;
}

export interface RenderProgressEvent {
  jobId: string;
  userId: string;
  status: RenderStatus;
  progress: number;
  queuePosition?: number | null;
  estimatedWaitMs?: number | null;
  outputUrl?: string | null;
  errorCode?: string | null;
  errorMessage?: string | null;
  timestamp: string;
}

export interface RenderCancelSignal {
  jobId: string;
  requestedAt: string;
}
