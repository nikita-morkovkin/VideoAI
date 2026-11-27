import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const newsFlashSchema = z.object({
  categoryTag: withFieldMeta(z.string().trim().min(1).max(28), {
    label: 'Рубрика',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'ТЕХНОЛОГИИ',
    group: 'Новость',
    maxLength: 28,
  }),
  title: withFieldMeta(z.string().trim().min(1).max(110), {
    label: 'Заголовок новости',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Вышло крупное обновление видеодвижка',
    group: 'Новость',
    maxLength: 110,
  }),
  summary: withFieldMeta(z.string().trim().min(1).max(220), {
    label: 'Краткое содержание',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    placeholder: 'Главные факты и детали события в двух предложениях',
    group: 'Новость',
    maxLength: 220,
  }),
  sourceLabel: withFieldMeta(z.string().trim().min(1).max(48), {
    label: 'Источник',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'VideoAI Daily',
    group: 'Новость',
    maxLength: 48,
  }),
  showLiveDot: withFieldMeta(z.boolean().default(true), {
    label: 'Показать индикатор эфира',
    inputType: FIELD_INPUT_TYPE.BOOLEAN,
    group: 'Оформление',
  }),
  accentColor: withFieldMeta(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Укажите цвет в формате HEX'), {
    label: 'Акцентный цвет',
    inputType: FIELD_INPUT_TYPE.COLOR,
    group: 'Оформление',
  }),
  coverImageUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Изображение обложки',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    group: 'Медиа',
    required: false,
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

export type NewsFlashProps = z.infer<typeof newsFlashSchema>;

export const newsFlashDefaultProps: NewsFlashProps = {
  categoryTag: 'СРОЧНО',
  title: 'Рендеринг вертикальных роликов ускорился в 3 раза',
  summary:
    'Новая архитектура очередей и кэширования шрифтов позволяет собирать десятки видео параллельно без потери качества.',
  sourceLabel: 'Редакция VideoAI',
  showLiveDot: true,
  accentColor: '#EF4444',
  coverImageUrl: '',
  audioUrl: '',
  audioVolume: 0.75,
};
