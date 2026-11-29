'use client';

import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { formatFramesToSeconds } from '@/utils/format-duration.util';
import type { TemplateMetadata } from '@videoai/templates';
import { ArrowRight, Clock, MonitorSmartphone } from 'lucide-react';
import Link from 'next/link';

type TemplateCardProps = {
  template: TemplateMetadata;
};

const TemplateCard = ({ template }: TemplateCardProps) => {
  const durationLabel = formatFramesToSeconds(template.durationInFrames, template.fps);
  const resolutionLabel = `${template.width}x${template.height} · ${template.fps} fps`;
  const editorHref = `/editor/${template.id}`;
  const accentStyle = { backgroundColor: template.accentColor };

  const editorLinkClassName = buttonVariants({ className: 'w-full' });

  return (
    <Card className="flex flex-col justify-between border-border bg-card transition-colors hover:border-foreground/25">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="font-normal">
            {template.category}
          </Badge>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">v{template.version}</span>
            <span
              className="h-3 w-3 rounded-full border border-border"
              style={accentStyle}
              title={`Акцентный цвет: ${template.accentColor}`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold leading-snug">{template.name}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {template.description}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {durationLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <MonitorSmartphone className="h-3.5 w-3.5" />
            {resolutionLabel}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Link href={editorHref} className={editorLinkClassName}>
          Открыть редактор
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  );
};

export default TemplateCard;
