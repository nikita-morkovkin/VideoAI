import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { calculateScenesDuration } from '../../utils/scene.utils';
import {
  COURSE_PROMO_DEFAULT_SCENES,
  coursePromoDefaultProps,
  coursePromoSchema,
  type CoursePromoProps,
} from './course-promo.schema';
import { CoursePromoComposition } from './CoursePromoComponent';

const DEFAULT_DURATION = calculateScenesDuration(COURSE_PROMO_DEFAULT_SCENES, 450);

export const coursePromoTemplate: TemplateDefinition<CoursePromoProps> = {
  id: 'course-promo',
  version: '1.0.0',
  name: 'Промо курса',
  description:
    'Четырёхсценовый ролик о курсе: обложка и оффер, результаты, формат потока и условия.',
  category: 'Курсы',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: DEFAULT_DURATION,
  accentColor: '#10B981',
  schema: coursePromoSchema,
  objectSchema: coursePromoSchema,
  defaultProps: coursePromoDefaultProps,
  component: CoursePromoComposition,
  calculateDurationInFrames: (props) => calculateScenesDuration(props.scenes, DEFAULT_DURATION),
};
