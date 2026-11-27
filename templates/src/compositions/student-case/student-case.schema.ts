import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { scenesArraySchema, type SceneItem } from '../../types/scene.types';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const STUDENT_CASE_DEFAULT_SCENES: SceneItem[] = [
  { id: 'hero', label: '1. Герой кейса', enabled: true, durationInFrames: 105 },
  { id: 'before-after', label: '2. Точка А → Точка Б', enabled: true, durationInFrames: 120 },
  { id: 'quote', label: '3. Цитата ученика', enabled: true, durationInFrames: 120 },
  { id: 'cta', label: '4. Финальный призыв', enabled: true, durationInFrames: 105 },
];

export const studentCaseSchema = z.object({
  caseBadge: withFieldMeta(z.string().trim().min(1).max(32), {
    label: 'Заголовок рубрики',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'КЕЙС УЧЕНИКА',
    group: 'Герой',
    maxLength: 32,
  }),
  studentName: withFieldMeta(z.string().trim().min(1).max(60), {
    label: 'Имя ученика',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Дмитрий Орлов',
    group: 'Герой',
    maxLength: 60,
  }),
  studentCourse: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Курс или специализация',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Выпускник курса по дизайну сайтов',
    group: 'Герой',
    maxLength: 80,
  }),
  studentPhotoUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фото ученика (квадратное)',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    expectedAspectRatio: 'square',
    group: 'Герой',
    required: false,
  }),
  beforeText: withFieldMeta(z.string().trim().min(1).max(120), {
    label: 'Точка А (До)',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    group: 'Результат',
    maxLength: 120,
  }),
  afterText: withFieldMeta(z.string().trim().min(1).max(120), {
    label: 'Точка Б (После)',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    group: 'Результат',
    maxLength: 120,
  }),
  highlightMetric: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Главная цифра кейса',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '140 000 ₽ / мес',
    group: 'Результат',
    maxLength: 40,
  }),
  quote: withFieldMeta(z.string().trim().min(1).max(220), {
    label: 'Отзыв ученика',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    group: 'Отзыв',
    maxLength: 220,
  }),
  ctaText: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Текст кнопки CTA',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Хочу такой же результат',
    group: 'Финал',
    maxLength: 40,
  }),
  accentColor: withFieldMeta(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Укажите цвет в формате HEX'), {
    label: 'Акцентный цвет',
    inputType: FIELD_INPUT_TYPE.COLOR,
    group: 'Оформление',
  }),
  backgroundColor: withFieldMeta(
    z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Укажите цвет в формате HEX')
      .default('#18181B'),
    {
      label: 'Цвет фона',
      inputType: FIELD_INPUT_TYPE.COLOR,
      group: 'Оформление',
    },
  ),
  scenes: withFieldMeta(scenesArraySchema.default(STUDENT_CASE_DEFAULT_SCENES), {
    label: 'Сцены и порядок показа',
    inputType: FIELD_INPUT_TYPE.SCENES,
    description: 'Выберите нужные сцены и задайте их порядок',
    group: 'Сцены',
    minActiveScenes: 1,
  }),
  audioUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фоновая музыка',
    inputType: FIELD_INPUT_TYPE.AUDIO,
    group: 'Медиа',
    required: false,
  }),
  audioVolume: withFieldMeta(z.number().min(0).max(1).default(0.75), {
    label: 'Громкость аудио',
    inputType: FIELD_INPUT_TYPE.NUMBER,
    min: 0,
    max: 1,
    step: 0.1,
    group: 'Медиа',
  }),
});

export type StudentCaseProps = z.infer<typeof studentCaseSchema>;

export const studentCaseDefaultProps: StudentCaseProps = {
  caseBadge: 'КЕЙС УЧЕНИКА',
  studentName: 'Дмитрий Орлов',
  studentCourse: 'Выпускник курса «Веб-дизайн на фрилансе»',
  studentPhotoUrl: '',
  beforeText: 'Работал в найме без роста, не было опыта и портфолио в дизайне',
  afterText: 'Взял 3 постоянных клиентов и полностью перешёл на удалёнку за 2 месяца',
  highlightMetric: '140 000 ₽ / мес',
  quote:
    'Самым ценным стали разборы наставника — я перестал бояться называть достойный чек за свою работу.',
  ctaText: 'Повторить результат',
  accentColor: '#F59E0B',
  backgroundColor: '#18181B',
  scenes: STUDENT_CASE_DEFAULT_SCENES,
  audioUrl: '',
  audioVolume: 0.75,
};
