import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { calculateScenesDuration } from '../../utils/scene.utils';
import {
  SPECIAL_OFFER_DEFAULT_SCENES,
  specialOfferDefaultProps,
  specialOfferSchema,
  type SpecialOfferProps,
} from './special-offer.schema';
import { SpecialOfferComposition } from './SpecialOfferComponent';

const DEFAULT_DURATION = calculateScenesDuration(SPECIAL_OFFER_DEFAULT_SCENES, 450);

export const specialOfferTemplate: TemplateDefinition<SpecialOfferProps> = {
  id: 'special-offer',
  version: '1.0.0',
  name: 'Спецпредложение',
  description:
    'Четырёхсценовый акционный ролик: скидка, сравнение цен, три бонуса тарифа и дедлайн с CTA.',
  category: 'Акции',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: DEFAULT_DURATION,
  accentColor: '#F43F5E',
  schema: specialOfferSchema,
  objectSchema: specialOfferSchema,
  defaultProps: specialOfferDefaultProps,
  component: SpecialOfferComposition,
  calculateDurationInFrames: (props) => calculateScenesDuration(props.scenes, DEFAULT_DURATION),
};
