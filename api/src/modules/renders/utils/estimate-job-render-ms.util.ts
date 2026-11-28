import { MIN_ESTIMATED_WAIT_MS } from '../constants';

export function estimateJobRenderMs(
  durationMs: number | null,
  avgMsPerVideoSecond: number,
): number {
  const videoSeconds = durationMs && durationMs > 0 ? durationMs / 1000 : 15;

  return Math.max(MIN_ESTIMATED_WAIT_MS, Math.round(videoSeconds * avgMsPerVideoSecond));
}
