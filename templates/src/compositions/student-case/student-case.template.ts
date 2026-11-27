import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { calculateScenesDuration } from '../../utils/scene.utils';
import {
  STUDENT_CASE_DEFAULT_SCENES,
  studentCaseDefaultProps,
  studentCaseSchema,
  type StudentCaseProps,
} from './student-case.schema';
import { StudentCaseComposition } from './StudentCaseComponent';

const DEFAULT_DURATION = calculateScenesDuration(STUDENT_CASE_DEFAULT_SCENES, 450);

export const studentCaseTemplate: TemplateDefinition<StudentCaseProps> = {
  id: 'student-case',
  version: '1.0.0',
  name: 'Кейс ученика',
  description:
    'Четырёхсценовый кейс выпускника: карточка героя, трансформация До/После, отзыв и CTA.',
  category: 'Кейсы',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: DEFAULT_DURATION,
  accentColor: '#F59E0B',
  schema: studentCaseSchema,
  objectSchema: studentCaseSchema,
  defaultProps: studentCaseDefaultProps,
  component: StudentCaseComposition,
  calculateDurationInFrames: (props) => calculateScenesDuration(props.scenes, DEFAULT_DURATION),
};
