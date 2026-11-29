'use client';

import { Badge } from '@/components/ui/Badge';
import { formatFramesToSeconds } from '@/utils/format-duration.util';
import { Player } from '@remotion/player';
import type { RegisteredTemplate } from '@videoai/templates';
import { Clock, MonitorSmartphone } from 'lucide-react';

type VideoPreviewPlayerProps = {
  template: RegisteredTemplate;
  inputProps: Record<string, unknown>;
  durationInFrames: number;
};

const VideoPreviewPlayer = ({
  template,
  inputProps,
  durationInFrames,
}: VideoPreviewPlayerProps) => {
  const durationLabel = formatFramesToSeconds(durationInFrames, template.fps);
  const resolutionLabel = `${template.width}x${template.height} · ${template.fps} fps`;
  const playerStyle = {
    width: '100%',
    aspectRatio: `${template.width} / ${template.height}`,
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-90 items-center justify-between gap-2">
        <Badge variant="secondary" className="gap-1.5 font-normal">
          <Clock className="h-3.5 w-3.5" />
          {durationLabel}
        </Badge>
        <Badge variant="outline" className="gap-1.5 font-normal text-muted-foreground">
          <MonitorSmartphone className="h-3.5 w-3.5" />
          {resolutionLabel}
        </Badge>
      </div>

      <div className="w-full max-w-90 overflow-hidden rounded-2xl border border-border bg-black shadow-2xl">
        <Player
          component={template.component}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          fps={template.fps}
          compositionWidth={template.width}
          compositionHeight={template.height}
          style={playerStyle}
          controls
          loop
          acknowledgeRemotionLicense
        />
      </div>
    </div>
  );
};

export default VideoPreviewPlayer;
