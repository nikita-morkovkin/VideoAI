import { RENDER_STATUS, type RenderStatus } from '@videoai/shared';

type RenderStatusMeta = {
  label: string;
  badgeVariant: 'default' | 'secondary' | 'destructive' | 'outline';
};

export const RENDER_STATUS_META: Record<RenderStatus, RenderStatusMeta> = {
  [RENDER_STATUS.QUEUED]: {
    label: 'В очереди',
    badgeVariant: 'secondary',
  },
  [RENDER_STATUS.PROCESSING]: {
    label: 'Рендерится',
    badgeVariant: 'default',
  },
  [RENDER_STATUS.COMPLETED]: {
    label: 'Готово',
    badgeVariant: 'outline',
  },
  [RENDER_STATUS.FAILED]: {
    label: 'Ошибка',
    badgeVariant: 'destructive',
  },
  [RENDER_STATUS.CANCELLED]: {
    label: 'Отменено',
    badgeVariant: 'outline',
  },
};
