import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { scenesArraySchema, type SceneItem } from '../../types/scene.types';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const COURSE_PROMO_DEFAULT_SCENES: SceneItem[] = [
  { id: 'hook', label: '1. Обложка и название курса', enabled: true, durationInFrames: 105 },
  { id: 'benefits', label: '2. Результаты обучения', enabled: true, durationInFrames: 120 },
  { id: 'details', label: '3. Формат и старт потока', enabled: true, durationInFrames: 120 },
  { id: 'offer', label: '4. Условия и кнопка', enabled: true, durationInFrames: 105 },
];

export const coursePromoSchema = z.object({
  courseLabel: withFieldMeta(z.string().trim().min(1).max(32), {
    label: 'Метка формата',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'ОНЛАЙН-КУРС',
    group: 'Курс',
    maxLength: 32,
  }),
  courseTitle: withFieldMeta(z.string().trim().min(1).max(90), {
    label: 'Название курса',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Профессия: Веб-дизайнер на фрилансе',
    group: 'Курс',
    maxLength: 90,
  }),
  tagline: withFieldMeta(z.string().trim().min(1).max(160), {
    label: 'Краткий оффер',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    placeholder: 'От первых макетов до стабильных заказов за 8 недель',
    group: 'Курс',
    maxLength: 160,
  }),
  coverImageUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Обложка курса (горизонтальная)',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    expectedAspectRatio: 'landscape',
    group: 'Курс',
    required: false,
  }),
  benefitOne: withFieldMeta(z.string().trim().min(1).max(85), {
    label: 'Результат 1',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 85,
  }),
  benefitTwo: withFieldMeta(z.string().trim().min(1).max(85), {
    label: 'Результат 2',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 85,
  }),
  benefitThree: withFieldMeta(z.string().trim().min(1).max(85), {
    label: 'Результат 3',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 85,
  }),
  durationLabel: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Длительность',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '8 недель практики',
    group: 'Детали',
    maxLength: 40,
  }),
  startDateLabel: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Старт потока',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Старт 5 декабря',
    group: 'Детали',
    maxLength: 40,
  }),
  priceText: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Стоимость или рассрочка',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'от 3 900 ₽ / мес',
    group: 'Оффер',
    maxLength: 40,
  }),
  ctaText: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Текст кнопки CTA',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Смотреть программу',
    group: 'Оффер',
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
      .default('#111827'),
    {
      label: 'Цвет фона',
      inputType: FIELD_INPUT_TYPE.COLOR,
      group: 'Оформление',
    },
  ),
  scenes: withFieldMeta(scenesArraySchema.default(COURSE_PROMO_DEFAULT_SCENES), {
    label: 'Сцены и порядок показа',
    inputType: FIELD_INPUT_TYPE.SCENES,
    description: 'Включайте, отключайте и переставляйте сцены ролика',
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

export type CoursePromoProps = z.infer<typeof coursePromoSchema>;

export const coursePromoDefaultProps: CoursePromoProps = {
  courseLabel: 'НОВЫЙ ПОТОК',
  courseTitle: 'Коммерческий веб-дизайн с нуля',
  tagline: 'Освойте востребованную профессию и соберите портфолио из 4 реальных проектов.',
  coverImageUrl: '',
  benefitOne: 'Личная обратная связь от практикующих наставников',
  benefitTwo: 'Четыре готовых коммерческих проекта в портфолио',
  benefitThree: 'Пошаговый план выхода на первых заказчиков',
  durationLabel: '8 недель практики',
  startDateLabel: 'Старт 5 декабря',
  priceText: 'от 3 900 ₽ / мес',
  ctaText: 'Узнать программу',
  accentColor: '#10B981',
  backgroundColor: '#111827',
  scenes: COURSE_PROMO_DEFAULT_SCENES,
  audioUrl: '',
  audioVolume: 0.75,
};
