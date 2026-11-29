import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { scenesArraySchema, type SceneItem } from '../../types/scene.types';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const SPECIAL_OFFER_DEFAULT_SCENES: SceneItem[] = [
  { id: 'hero', label: '1. Анонс скидки', enabled: true, durationInFrames: 105 },
  { id: 'price-offer', label: '2. Цена и выгода', enabled: true, durationInFrames: 120 },
  { id: 'bonuses', label: '3. Бонусы тарифа', enabled: true, durationInFrames: 120 },
  { id: 'cta', label: '4. Дедлайн и CTA', enabled: true, durationInFrames: 105 },
];

export const specialOfferSchema = z.object({
  promoBadge: withFieldMeta(z.string().trim().min(1).max(32), {
    label: 'Бейдж акции',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'СПЕЦПРЕДЛОЖЕНИЕ',
    group: 'Акция',
    maxLength: 32,
  }),
  discountLabel: withFieldMeta(z.string().trim().min(1).max(20), {
    label: 'Размер скидки',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '-40%',
    group: 'Акция',
    maxLength: 20,
  }),
  offerTitle: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Название предложения',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Флагманский курс по фрилансу',
    group: 'Акция',
    maxLength: 80,
  }),
  coverImageUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Обложка акции (квадратная)',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    expectedAspectRatio: 'square',
    group: 'Акция',
    required: false,
  }),
  oldPrice: withFieldMeta(z.string().trim().min(1).max(30), {
    label: 'Старая цена',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '49 900 ₽',
    group: 'Цена',
    maxLength: 30,
  }),
  newPrice: withFieldMeta(z.string().trim().min(1).max(30), {
    label: 'Цена по акции',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '29 900 ₽',
    group: 'Цена',
    maxLength: 30,
  }),
  offerDetails: withFieldMeta(z.string().trim().min(1).max(160), {
    label: 'Описание выгоды',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    group: 'Цена',
    maxLength: 160,
  }),
  bonusFirst: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Бонус 1',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Личный разбор портфолио с наставником',
    group: 'Бонусы',
    maxLength: 80,
  }),
  bonusSecond: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Бонус 2',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Библиотека шаблонов и скриптов продаж',
    group: 'Бонусы',
    maxLength: 80,
  }),
  bonusThird: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Бонус 3',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Доступ в закрытый чат с вакансиями',
    group: 'Бонусы',
    maxLength: 80,
  }),
  deadlineText: withFieldMeta(z.string().trim().min(1).max(50), {
    label: 'Ограничение по сроку',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Только до 30 ноября',
    group: 'Финал',
    maxLength: 50,
  }),
  ctaText: withFieldMeta(z.string().trim().min(1).max(40), {
    label: 'Текст кнопки CTA',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Забрать со скидкой',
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
      .default('#0F172A'),
    {
      label: 'Цвет фона',
      inputType: FIELD_INPUT_TYPE.COLOR,
      group: 'Оформление',
    },
  ),
  scenes: withFieldMeta(scenesArraySchema.default(SPECIAL_OFFER_DEFAULT_SCENES), {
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

export type SpecialOfferProps = z.infer<typeof specialOfferSchema>;

export const specialOfferDefaultProps: SpecialOfferProps = {
  promoBadge: 'СПЕЦПРЕДЛОЖЕНИЕ',
  discountLabel: '-40%',
  offerTitle: 'Флагманский курс по фрилансу',
  coverImageUrl: '',
  oldPrice: '49 900 ₽',
  newPrice: '29 900 ₽',
  offerDetails:
    'Полная программа обучения с обратной связью и гарантированной практикой на реальных задачах.',
  bonusFirst: 'Личный разбор портфолио с наставником',
  bonusSecond: 'Библиотека шаблонов и скриптов продаж',
  bonusThird: 'Доступ в закрытый чат с вакансиями',
  deadlineText: 'Предложение действует до 30 ноября',
  ctaText: 'Забрать со скидкой',
  accentColor: '#F43F5E',
  backgroundColor: '#0F172A',
  scenes: SPECIAL_OFFER_DEFAULT_SCENES,
  audioUrl: '',
  audioVolume: 0.75,
};
