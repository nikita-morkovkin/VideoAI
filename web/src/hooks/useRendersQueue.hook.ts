'use client';

import { apiClient } from '@/api/api-client';
import { getApiErrorMessage } from '@/utils/api-error.util';
import {
  TERMINAL_RENDER_STATUSES,
  type RenderJobDto,
  type RenderProgressEvent,
} from '@videoai/shared';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from './useAuth.hook';

const RENDER_PROGRESS_EVENT_NAME = 'render.progress';

const isProgressEvent = (value: unknown): value is RenderProgressEvent => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return typeof candidate.jobId === 'string' && typeof candidate.status === 'string';
};

const mergeProgressEvent = (job: RenderJobDto, event: RenderProgressEvent): RenderJobDto => ({
  ...job,
  status: event.status,
  progress: event.progress,
  queuePosition: event.queuePosition !== undefined ? event.queuePosition : job.queuePosition,
  estimatedWaitMs:
    event.estimatedWaitMs !== undefined ? event.estimatedWaitMs : job.estimatedWaitMs,
  outputUrl: event.outputUrl !== undefined ? event.outputUrl : job.outputUrl,
  errorCode: event.errorCode !== undefined ? event.errorCode : job.errorCode,
  errorMessage: event.errorMessage !== undefined ? event.errorMessage : job.errorMessage,
});

type ReturnProps = {
  jobs: RenderJobDto[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSseConnected: boolean;
  error: string | null;
  cancellingIds: string[];
  refreshJobs: () => Promise<void>;
  cancelJob: (jobId: string) => Promise<void>;
};

export const useRendersQueue = (): ReturnProps => {
  const { token } = useAuth();
  const [jobs, setJobs] = useState<RenderJobDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSseConnected, setIsSseConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingIds, setCancellingIds] = useState<string[]>([]);

  const fetchJobs = useCallback(async (): Promise<void> => {
    try {
      const data = await apiClient.renders.list();

      setJobs(data);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Не удалось загрузить список рендеров.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadInitialJobs = async (): Promise<void> => {
      try {
        const data = await apiClient.renders.list();

        if (!isCancelled) {
          setJobs(data);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(getApiErrorMessage(err, 'Не удалось загрузить список рендеров.'));
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadInitialJobs();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    const eventsUrl = apiClient.renders.getEventsUrl(token);
    const eventSource = new EventSource(eventsUrl);

    const handleProgressEvent = (event: MessageEvent<string>): void => {
      try {
        const parsed: unknown = JSON.parse(event.data);

        if (!isProgressEvent(parsed)) {
          return;
        }

        let jobFound = false;

        setJobs((prevJobs) =>
          prevJobs.map((job) => {
            if (job.id !== parsed.jobId) {
              return job;
            }

            jobFound = true;

            return mergeProgressEvent(job, parsed);
          }),
        );

        const isTerminal = TERMINAL_RENDER_STATUSES.includes(parsed.status);

        if (!jobFound || isTerminal) {
          fetchJobs();
        }
      } catch {
        return;
      }
    };

    eventSource.onopen = () => {
      setIsSseConnected(true);
    };

    eventSource.onerror = () => {
      setIsSseConnected(false);
    };

    eventSource.addEventListener(RENDER_PROGRESS_EVENT_NAME, handleProgressEvent);

    return () => {
      eventSource.removeEventListener(RENDER_PROGRESS_EVENT_NAME, handleProgressEvent);
      eventSource.close();
      setIsSseConnected(false);
    };
  }, [token, fetchJobs]);

  const refreshJobs = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    await fetchJobs();
  }, [fetchJobs]);

  const cancelJob = useCallback(
    async (jobId: string): Promise<void> => {
      setCancellingIds((prev) => [...prev, jobId]);

      try {
        await apiClient.renders.cancel(jobId);
        toast.info('Рендер отменён');
        await fetchJobs();
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Не удалось отменить рендер.'));
      } finally {
        setCancellingIds((prev) => prev.filter((id) => id !== jobId));
      }
    },
    [fetchJobs],
  );

  return {
    jobs,
    isLoading,
    isRefreshing,
    isSseConnected,
    error,
    cancellingIds,
    refreshJobs,
    cancelJob,
  };
};
