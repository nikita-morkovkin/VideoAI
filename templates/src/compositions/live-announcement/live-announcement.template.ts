import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { calculateScenesDuration } from '../../utils/scene.utils';
import {
  LIVE_ANNOUNCEMENT_DEFAULT_SCENES,
  liveAnnouncementDefaultProps,
  liveAnnouncementSchema,
  type LiveAnnouncementProps,
} from './live-announcement.schema';
import { LiveAnnouncementComposition } from './LiveAnnouncementComponent';

const DEFAULT_DURATION = calculateScenesDuration(LIVE_ANNOUNCEMENT_DEFAULT_SCENES, 450);

export const liveAnnouncementTemplate: TemplateDefinition<LiveAnnouncementProps> = {
  id: 'live-announcement',
  version: '1.0.0',
  name: 'Анонс эфира',
  description:
    'Четырёхсценовый анонс вебинара: интро с датой, карточка спикера, программа и финальный CTA.',
  category: 'Эфиры',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: DEFAULT_DURATION,
  accentColor: '#6366F1',
  schema: liveAnnouncementSchema,
  objectSchema: liveAnnouncementSchema,
  defaultProps: liveAnnouncementDefaultProps,
  component: LiveAnnouncementComposition,
  calculateDurationInFrames: (props) => calculateScenesDuration(props.scenes, DEFAULT_DURATION),
};
