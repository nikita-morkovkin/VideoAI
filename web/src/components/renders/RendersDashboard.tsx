'use client';

import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useRendersQueue } from '@/hooks/useRendersQueue.hook';
import {
  ACTIVE_RENDER_STATUSES,
  TERMINAL_RENDER_STATUSES,
  type RenderJobDto,
} from '@videoai/shared';
import { Layers, Loader2, Radio, RefreshCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import ClearHistoryDialog from './ClearHistoryDialog';
import RenderJobCard from './RenderJobCard';
import VideoPreviewDialog from './VideoPreviewDialog';

const RendersDashboard = () => {
  const [previewJob, setPreviewJob] = useState<RenderJobDto | null>(null);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState<boolean>(false);
  const {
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
  } = useRendersQueue();

  const activeJobs = useMemo(
    () => jobs.filter((job) => ACTIVE_RENDER_STATUSES.includes(job.status)),
    [jobs],
  );

  const historyJobs = useMemo(
    () => jobs.filter((job) => TERMINAL_RENDER_STATUSES.includes(job.status)),
    [jobs],
  );

  const sseBadgeVariant = isSseConnected ? 'secondary' : 'outline';
  const sseLabel = isSseConnected ? 'Live SSE' : 'Переподключение...';
  const catalogLinkClassName = buttonVariants({ size: 'sm' });

  const handleRefresh = () => refreshJobs();
  const handleCancelJob = (jobId: string) => cancelJob(jobId);
  const handleDeleteJob = (jobId: string) => deleteJob(jobId);
  const handleOpenPreview = (job: RenderJobDto) => setPreviewJob(job);
  const handleClosePreview = () => setPreviewJob(null);
  const handleOpenClearDialog = () => setIsClearDialogOpen(true);

  const handleClearDialogChange = (open: boolean): void => {
    if (!isClearingHistory) {
      setIsClearDialogOpen(open);
    }
  };

  const handleConfirmClearHistory = async (): Promise<void> => {
    const isCleared = await clearHistory();

    if (isCleared) {
      setIsClearDialogOpen(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Очередь рендеров
            </h1>
            <Badge variant={sseBadgeVariant} className="gap-1.5 font-normal">
              <Radio className="h-3 w-3" />
              {sseLabel}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Статусы, прогресс и позиция в очереди обновляются автоматически.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            onClick={handleRefresh}
          >
            {isRefreshing ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-1.5 h-4 w-4" />
            )}
            Обновить
          </Button>
          <Link href="/" className={catalogLinkClassName}>
            <Layers className="mr-1.5 h-4 w-4" />
            Новый ролик
          </Link>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {!isLoading && jobs.length === 0 && (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-muted-foreground">У вас пока нет задач на рендер.</p>
            <Link href="/" className={catalogLinkClassName}>
              Перейти к шаблонам
            </Link>
          </CardContent>
        </Card>
      )}

      {activeJobs.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            В работе ({activeJobs.length})
          </h2>
          {activeJobs.map((job) => (
            <RenderJobCard
              key={job.id}
              job={job}
              isCancelling={cancellingIds.includes(job.id)}
              isDeleting={false}
              onCancel={handleCancelJob}
              onDelete={handleDeleteJob}
              onPreview={handleOpenPreview}
            />
          ))}
        </div>
      )}

      {historyJobs.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              История ({historyJobs.length})
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              disabled={isClearingHistory}
              onClick={handleOpenClearDialog}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Очистить историю
            </Button>
          </div>
          {historyJobs.map((job) => (
            <RenderJobCard
              key={job.id}
              job={job}
              isCancelling={cancellingIds.includes(job.id)}
              isDeleting={deletingIds.includes(job.id)}
              onCancel={handleCancelJob}
              onDelete={handleDeleteJob}
              onPreview={handleOpenPreview}
            />
          ))}
        </div>
      )}
      <VideoPreviewDialog job={previewJob} onClose={handleClosePreview} />
      <ClearHistoryDialog
        isOpen={isClearDialogOpen}
        historyCount={historyJobs.length}
        isClearing={isClearingHistory}
        onOpenChange={handleClearDialogChange}
        onConfirm={handleConfirmClearHistory}
      />
    </section>
  );
};

export default RendersDashboard;
