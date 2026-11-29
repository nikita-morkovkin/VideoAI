'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { formatFramesToSeconds } from '@/utils/format-duration.util';
import type { SceneItem } from '@videoai/templates';
import { ArrowDown, ArrowUp } from 'lucide-react';

type SceneRowProps = {
  scene: SceneItem;
  index: number;
  totalCount: number;
  fps: number;
  canDisable: boolean;
  onToggle: (sceneId: string, enabled: boolean) => void;
  onMove: (index: number, direction: -1 | 1) => void;
};

const SceneRow = ({
  scene,
  index,
  totalCount,
  fps,
  canDisable,
  onToggle,
  onMove,
}: SceneRowProps) => {
  const isFirst = index === 0;
  const isLast = index === totalCount - 1;
  const isSwitchDisabled = scene.enabled && !canDisable;
  const durationLabel = formatFramesToSeconds(scene.durationInFrames, fps);
  const rowClassName = scene.enabled
    ? 'flex items-center justify-between gap-3 rounded-lg border border-border bg-background/70 px-3 py-2.5'
    : 'flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/30 px-3 py-2.5 opacity-60';

  const handleMoveUp = (): void => {
    onMove(index, -1);
  };

  const handleMoveDown = (): void => {
    onMove(index, 1);
  };

  const handleCheckedChange = (checked: boolean): void => {
    onToggle(scene.id, checked);
  };

  return (
    <div className={rowClassName}>
      <div className="flex min-w-0 items-center gap-3">
        <Switch
          checked={scene.enabled}
          disabled={isSwitchDisabled}
          onCheckedChange={handleCheckedChange}
          aria-label={`Переключить сцену ${scene.label}`}
        />

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {index + 1}. {scene.label}
          </p>
          <Badge variant="outline" className="mt-1 text-[11px] font-normal">
            {durationLabel}
          </Badge>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isFirst}
          onClick={handleMoveUp}
          aria-label="Поднять сцену выше"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isLast}
          onClick={handleMoveDown}
          aria-label="Опустить сцену ниже"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default SceneRow;
