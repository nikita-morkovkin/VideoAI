import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { newsFlashDefaultProps, newsFlashSchema, type NewsFlashProps } from './news-flash.schema';
import { NewsFlashComposition } from './NewsFlashComponent';

export const newsFlashTemplate: TemplateDefinition<NewsFlashProps> = {
  id: 'news-flash',
  version: '1.0.0',
  name: 'Новостная молния',
  description: 'Новостной формат с обложкой, индикатором эфира, карточкой текста и прогресс-баром.',
  category: 'Новости',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: 210,
  accentColor: '#EF4444',
  schema: newsFlashSchema,
  objectSchema: newsFlashSchema,
  defaultProps: newsFlashDefaultProps,
  component: NewsFlashComposition,
};
