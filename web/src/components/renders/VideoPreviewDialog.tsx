'use client';

import { buttonVariants } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { formatMsToSeconds } from '@/utils/format-duration.util';
import { formatBytesToMb } from '@/utils/format-render-meta.util';
import type { RenderJobDto } from '@videoai/shared';
import { templateRegistry } from '@videoai/templates';
import { Download } from 'lucide-react';

type VideoPreviewDialogProps = {
  job: RenderJobDto | null;
  onClose: () => void;
};

const VideoPreviewDialog = ({ job, onClose }: VideoPreviewDialogProps) => {
  const isOpen = job !== null && Boolean(job.outputUrl);
  const templateName = job
    ? (templateRegistry.getById(job.templateId)?.name ?? job.templateId)
    : '';
  const durationLabel = job ? formatMsToSeconds(job.durationMs) : '';
  const sizeLabel = job ? formatBytesToMb(job.outputSizeBytes) : '';
  const downloadFileName = job ? `${job.templateId}-${job.id.slice(0, 8)}.mp4` : 'video.mp4';
  const downloadLinkClassName = buttonVariants({ className: 'w-full' });

  const handleOpenChange = (open: boolean): void => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{templateName}</DialogTitle>
          <DialogDescription>
            Длительность: {durationLabel} · Размер: {sizeLabel}
          </DialogDescription>
        </DialogHeader>

        {job?.outputUrl && (
          <div className="space-y-4">
            <div className="mx-auto w-full max-w-75 overflow-hidden rounded-xl border border-border bg-black">
              <video
                src={job.outputUrl}
                controls
                autoPlay
                playsInline
                className="aspect-9/16 w-full object-contain"
              />
            </div>

            <a href={job.outputUrl} download={downloadFileName} className={downloadLinkClassName}>
              <Download className="mr-2 h-4 w-4" />
              Скачать MP4
            </a>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VideoPreviewDialog;
