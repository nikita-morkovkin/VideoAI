import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { quoteCardDefaultProps, quoteCardSchema, type QuoteCardProps } from './quote-card.schema';
import { QuoteCardComposition } from './QuoteCardComponent';

export const quoteCardTemplate: TemplateDefinition<QuoteCardProps> = {
  id: 'quote-card',
  version: '1.0.0',
  name: 'Карточка цитаты',
  description: 'Минималистичная карточка с цитатой, выбором цветовой темы и блоком автора.',
  category: 'Контент',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: 150,
  accentColor: '#F59E0B',
  schema: quoteCardSchema,
  objectSchema: quoteCardSchema,
  defaultProps: quoteCardDefaultProps,
  component: QuoteCardComposition,
};
