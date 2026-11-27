import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const quoteCardSchema = z.object({
  quote: withFieldMeta(z.string().trim().min(1).max(240), {
    label: 'Текст цитаты',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    placeholder: 'Хороший инструмент экономит часы рутинной работы',
    group: 'Контент',
    maxLength: 240,
  }),
  authorName: withFieldMeta(z.string().trim().min(1).max(60), {
    label: 'Имя автора',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Алексей Смирнов',
    group: 'Автор',
    maxLength: 60,
  }),
  authorRole: withFieldMeta(z.string().trim().max(80).default(''), {
    label: 'Должность или подпись',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Основатель студии',
    group: 'Автор',
    maxLength: 80,
    required: false,
  }),
  avatarUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Аватар автора',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    group: 'Автор',
    required: false,
  }),
  theme: withFieldMeta(z.enum(['dark', 'light', 'emerald']).default('dark'), {
    label: 'Цветовая тема',
    inputType: FIELD_INPUT_TYPE.SELECT,
    group: 'Оформление',
    options: [
      { label: 'Тёмный графит', value: 'dark' },
      { label: 'Светлая бумага', value: 'light' },
      { label: 'Глубокий изумруд', value: 'emerald' },
    ],
  }),
  audioUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фоновая музыка',
    inputType: FIELD_INPUT_TYPE.AUDIO,
    group: 'Медиа',
    required: false,
  }),
  audioVolume: withFieldMeta(z.number().min(0).max(1).default(0.7), {
    label: 'Громкость аудио',
    inputType: FIELD_INPUT_TYPE.NUMBER,
    min: 0,
    max: 1,
    step: 0.1,
    group: 'Медиа',
  }),
});

export type QuoteCardProps = z.infer<typeof quoteCardSchema>;

export const quoteCardDefaultProps: QuoteCardProps = {
  quote: 'Автоматизация видео позволяет команде тратить время на идеи, а не на ручной монтаж.',
  authorName: 'Мария Волкова',
  authorRole: 'Руководитель видеопродакшена',
  avatarUrl: '',
  theme: 'dark',
  audioUrl: '',
  audioVolume: 0.7,
};
