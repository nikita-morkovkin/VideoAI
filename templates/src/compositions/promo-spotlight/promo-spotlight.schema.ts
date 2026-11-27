import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const promoSpotlightSchema = z.object({
  badge: withFieldMeta(z.string().trim().min(1).max(32), {
    label: 'Бейдж',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'НОВИНКА 2026',
    group: 'Контент',
    maxLength: 32,
  }),
  headline: withFieldMeta(z.string().trim().min(1).max(90), {
    label: 'Заголовок',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Запускайте видео за пару минут',
    group: 'Контент',
    maxLength: 90,
  }),
  subheadline: withFieldMeta(z.string().trim().min(1).max(180), {
    label: 'Подзаголовок',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    placeholder: 'Короткое описание преимущества или предложения',
    group: 'Контент',
    maxLength: 180,
  }),
  ctaText: withFieldMeta(z.string().trim().min(1).max(36), {
    label: 'Текст кнопки (CTA)',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Попробовать бесплатно',
    group: 'Контент',
    maxLength: 36,
  }),
  accentColor: withFieldMeta(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Укажите цвет в формате HEX'), {
    label: 'Акцентный цвет',
    inputType: FIELD_INPUT_TYPE.COLOR,
    group: 'Оформление',
  }),
  backgroundImageUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фоновое изображение',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    description: 'Необязательно. Без фото используется градиентный фон',
    group: 'Медиа',
    required: false,
  }),
  audioUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фоновая музыка',
    inputType: FIELD_INPUT_TYPE.AUDIO,
    group: 'Медиа',
    required: false,
  }),
  audioVolume: withFieldMeta(z.number().min(0).max(1).default(0.8), {
    label: 'Громкость аудио',
    inputType: FIELD_INPUT_TYPE.NUMBER,
    min: 0,
    max: 1,
    step: 0.1,
    group: 'Медиа',
  }),
});

export type PromoSpotlightProps = z.infer<typeof promoSpotlightSchema>;

export const promoSpotlightDefaultProps: PromoSpotlightProps = {
  badge: 'ПРЕМЬЕРА',
  headline: 'Создавайте ролики на основе данных',
  subheadline: 'Выберите шаблон, заполните форму и получите готовый MP4 в высоком качестве.',
  ctaText: 'Узнать подробнее',
  accentColor: '#6366F1',
  backgroundImageUrl: '',
  audioUrl: '',
  audioVolume: 0.8,
};
