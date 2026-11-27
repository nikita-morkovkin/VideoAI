import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import {
  promoSpotlightDefaultProps,
  promoSpotlightSchema,
  type PromoSpotlightProps,
} from './promo-spotlight.schema';
import { PromoSpotlightComposition } from './PromoSpotlightComponent';

export const promoSpotlightTemplate: TemplateDefinition<PromoSpotlightProps> = {
  id: 'promo-spotlight',
  version: '1.0.0',
  name: 'Промо-анонс',
  description:
    'Динамичный вертикальный шаблон с бейджем, крупным заголовком, фоновым фото и кнопкой CTA.',
  category: 'Маркетинг',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: 180,
  accentColor: '#6366F1',
  schema: promoSpotlightSchema,
  objectSchema: promoSpotlightSchema,
  defaultProps: promoSpotlightDefaultProps,
  component: PromoSpotlightComposition,
};
