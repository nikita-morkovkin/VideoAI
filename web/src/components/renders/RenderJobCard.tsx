'use client';

import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { RENDER_STATUS_META } from '@/constants/render-status.constants';
import { formatMsToSeconds } from '@/utils/format-duration.util';
import { formatBytesToMb, formatDateTime } from '@/utils/format-render-meta.util';
import { ACTIVE_RENDER_STATUSES, RENDER_STATUS, type RenderJobDto } from '@videoai/shared';
import { templateRegistry } from '@videoai/templates';
import { Clock, Download, FileVideo, Loader2, Play, Timer, Trash2, XCircle } from 'lucide-react';

type RenderJobCardProps = {
  job: RenderJobDto;
  isCancelling: boolean;
  isDeleting: boolean;
  onCancel: (jobId: string) => void;
  onDelete: (jobId: string) => void;
  onPreview: (job: RenderJobDto) => void;
};

const RenderJobCard = ({
  job,
  isCancelling,
  isDeleting,
  onCancel,
  onDelete,
  onPreview,
}: RenderJobCardProps) => {
  const statusMeta = RENDER_STATUS_META[job.status];
  const templateName = templateRegistry.getById(job.templateId)?.name ?? job.templateId;
  const isActive = ACTIVE_RENDER_STATUSES.includes(job.status);
  const isCompleted = job.status === RENDER_STATUS.COMPLETED && Boolean(job.outputUrl);
  const isFailed = job.status === RENDER_STATUS.FAILED;
  const createdLabel = formatDateTime(job.createdAt);
  const waitLabel = formatMsToSeconds(job.estimatedWaitMs);
  const durationLabel = formatMsToSeconds(job.durationMs);
  const renderTimeLabel = formatMsToSeconds(job.renderTimeMs);
  const sizeLabel = formatBytesToMb(job.outputSizeBytes);
  const downloadFileName = `${job.templateId}-${job.id.slice(0, 8)}.mp4`;
  const downloadLinkClassName = buttonVariants({ variant: 'default', size: 'sm' });

  const handleCancelClick = (): void => {
    onCancel(job.id);
  };

  const handleDeleteClick = (): void => {
    onDelete(job.id);
  };

  const handlePreviewClick = (): void => {
    onPreview(job);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-medium">{templateName}</CardTitle>
              <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Создано: {createdLabel} · ID: {job.id.slice(0, 8)}
            </p>
          </div>

          {isActive ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCancelling}
              onClick={handleCancelClick}
            >
              {isCancelling ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <XCircle className="mr-1.5 h-3.5 w-3.5" />
              )}
              Отменить
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              {isCompleted && job.outputUrl && (
                <>
                  <Button type="button" variant="secondary" size="sm" onClick={handlePreviewClick}>
                    <Play className="mr-1.5 h-3.5 w-3.5" />
                    Смотреть
                  </Button>
                  <a
                    href={job.outputUrl}
                    download={downloadFileName}
                    className={downloadLinkClassName}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    Скачать MP4
                  </a>
                </>
              )}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="px-2 text-muted-foreground hover:text-destructive"
                disabled={isDeleting}
                aria-label="Удалить запись"
                title="Удалить запись"
                onClick={handleDeleteClick}
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {isActive && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Прогресс рендера</span>
              <span className="font-mono text-foreground">{job.progress}%</span>
            </div>
            <Progress value={job.progress} />

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
              {job.queuePosition !== null && job.queuePosition > 0 && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Позиция в очереди: #{job.queuePosition}
                </span>
              )}
              {job.estimatedWaitMs !== null && job.estimatedWaitMs > 0 && (
                <span className="flex items-center gap-1.5">
                  <Timer className="h-3.5 w-3.5" />
                  Примерное ожидание: {waitLabel}
                </span>
              )}
            </div>
          </div>
        )}

        {isCompleted && (
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Ролик: {durationLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" />
              Рендер: {renderTimeLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <FileVideo className="h-3.5 w-3.5" />
              Размер: {sizeLabel}
            </span>
          </div>
        )}

        {isFailed && (
          <Alert variant="destructive">
            <AlertDescription className="text-xs">
              {job.errorMessage ?? 'Произошла ошибка при рендере ролика.'}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default RenderJobCard;
