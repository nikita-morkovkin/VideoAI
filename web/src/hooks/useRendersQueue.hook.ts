'use client';

import { apiClient } from '@/api/api-client';
import {
  isRenderProgressEvent,
  mergeRenderProgressEvent,
  RENDER_PROGRESS_EVENT_NAME,
} from '@/types/render-events.util';
import type { UseRendersQueueResult } from '@/types/renders.types';
import { getApiErrorMessage } from '@/utils/api-error.util';
import { TERMINAL_RENDER_STATUSES, type RenderJobDto } from '@videoai/shared';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from './useAuth.hook';

export const useRendersQueue = (): UseRendersQueueResult => {
  const { token } = useAuth();
  const [jobs, setJobs] = useState<RenderJobDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSseConnected, setIsSseConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingIds, setCancellingIds] = useState<string[]>([]);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [isClearingHistory, setIsClearingHistory] = useState<boolean>(false);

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

        if (!isRenderProgressEvent(parsed)) {
          return;
        }

        let jobFound = false;

        setJobs((prevJobs) =>
          prevJobs.map((job) => {
            if (job.id !== parsed.jobId) {
              return job;
            }

            jobFound = true;

            return mergeRenderProgressEvent(job, parsed);
          }),
        );

        if (!jobFound || TERMINAL_RENDER_STATUSES.includes(parsed.status)) {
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

  const deleteJob = useCallback(async (jobId: string): Promise<void> => {
    setDeletingIds((prev) => [...prev, jobId]);

    try {
      await apiClient.renders.remove(jobId);
      setJobs((prev) => prev.filter((job) => job.id !== jobId));
      toast.success('Запись удалена');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Не удалось удалить запись.'));
    } finally {
      setDeletingIds((prev) => prev.filter((id) => id !== jobId));
    }
  }, []);

  const clearHistory = useCallback(async (): Promise<boolean> => {
    setIsClearingHistory(true);

    try {
      const result = await apiClient.renders.clearHistory();

      setJobs((prev) => prev.filter((job) => !TERMINAL_RENDER_STATUSES.includes(job.status)));
      toast.success(`История очищена (удалено записей: ${result.deletedCount})`);

      return true;
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Не удалось очистить историю.'));

      return false;
    } finally {
      setIsClearingHistory(false);
    }
  }, []);

  return {
    jobs,
    isLoading,
    isRefreshing,
    isSseConnected,
    error,
    cancellingIds,
    deletingIds,
    isClearingHistory,
    refreshJobs,
    cancelJob,
    deleteJob,
    clearHistory,
  };
};
