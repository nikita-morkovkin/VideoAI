'use client';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Loader2, Trash2 } from 'lucide-react';

type ClearHistoryDialogProps = {
  isOpen: boolean;
  historyCount: number;
  isClearing: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

const ClearHistoryDialog = ({
  isOpen,
  historyCount,
  isClearing,
  onOpenChange,
  onConfirm,
}: ClearHistoryDialogProps) => {
  const handleCancelClick = (): void => {
    onOpenChange(false);
  };

  const handleConfirmClick = (): void => {
    onConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Очистить историю рендеров?</DialogTitle>
          <DialogDescription>
            Будут удалены все завершённые, отменённые и завершившиеся с ошибкой задачи (
            {historyCount}), а также связанные MP4-файлы. Активные рендеры в работе затронуты не
            будут.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isClearing} onClick={handleCancelClick}>
            Отмена
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isClearing}
            onClick={handleConfirmClick}
          >
            {isClearing ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-1.5 h-4 w-4" />
            )}
            Удалить всё
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClearHistoryDialog;
