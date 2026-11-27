import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { scenesArraySchema, type SceneItem } from '../../types/scene.types';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const LIVE_ANNOUNCEMENT_DEFAULT_SCENES: SceneItem[] = [
  { id: 'intro', label: '1. Интро и дата эфира', enabled: true, durationInFrames: 105 },
  { id: 'speaker', label: '2. Спикер', enabled: true, durationInFrames: 120 },
  { id: 'agenda', label: '3. Программа эфира', enabled: true, durationInFrames: 120 },
  { id: 'cta', label: '4. Призыв к регистрации', enabled: true, durationInFrames: 105 },
];

export const liveAnnouncementSchema = z.object({
  badge: withFieldMeta(z.string().trim().min(1).max(32), {
    label: 'Бейдж эфира',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'ПРЯМОЙ ЭФИР',
    group: 'Эфир',
    maxLength: 32,
  }),
  title: withFieldMeta(z.string().trim().min(1).max(100), {
    label: 'Тема эфира',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Как выйти на первые заказы за 30 дней',
    group: 'Эфир',
    maxLength: 100,
  }),
  dateTime: withFieldMeta(z.string().trim().min(1).max(48), {
    label: 'Дата и время',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '28 ноября в 19:00 МСК',
    group: 'Эфир',
    maxLength: 48,
  }),
  speakerName: withFieldMeta(z.string().trim().min(1).max(60), {
    label: 'Имя спикера',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Анна Соколова',
    group: 'Спикер',
    maxLength: 60,
  }),
  speakerRole: withFieldMeta(z.string().trim().min(1).max(120), {
    label: 'Регалии спикера',
    inputType: FIELD_INPUT_TYPE.TEXTAREA,
    placeholder: 'Арт-директор с опытом 8 лет, наставник Школы Фриланса',
    group: 'Спикер',
    maxLength: 120,
  }),
  speakerPhotoUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Фото спикера (вертикальное)',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    expectedAspectRatio: 'portrait',
    group: 'Спикер',
    required: false,
  }),
  topicOne: withFieldMeta(z.string().trim().min(1).max(90), {
    label: 'Тезис 1',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 90,
  }),
  topicTwo: withFieldMeta(z.string().trim().min(1).max(90), {
    label: 'Тезис 2',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 90,
  }),
  topicThree: withFieldMeta(z.string().trim().min(1).max(90), {
    label: 'Тезис 3',
    inputType: FIELD_INPUT_TYPE.TEXT,
    group: 'Программа',
    maxLength: 90,
  }),
  ctaText: withFieldMeta(z.string().trim().min(1).max(42), {
    label: 'Текст кнопки CTA',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Занять место бесплатно',
    group: 'Финал',
    maxLength: 42,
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
      .default('#0B1020'),
    {
      label: 'Цвет фона',
      inputType: FIELD_INPUT_TYPE.COLOR,
      group: 'Оформление',
    },
  ),
  scenes: withFieldMeta(scenesArraySchema.default(LIVE_ANNOUNCEMENT_DEFAULT_SCENES), {
    label: 'Сцены и порядок показа',
    inputType: FIELD_INPUT_TYPE.SCENES,
    description: 'Отключайте лишние сцены и меняйте их порядок',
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

export type LiveAnnouncementProps = z.infer<typeof liveAnnouncementSchema>;

export const liveAnnouncementDefaultProps: LiveAnnouncementProps = {
  badge: 'ПРЯМОЙ ЭФИР',
  title: 'Как фрилансеру собрать портфолио и взять первых клиентов',
  dateTime: '28 ноября в 19:00 МСК',
  speakerName: 'Анна Соколова',
  speakerRole: 'Ведущий наставник Школы Фриланса, 8 лет в коммерческом дизайне',
  speakerPhotoUrl: '',
  topicOne: 'Где искать платёжеспособных заказчиков без холодного спама',
  topicTwo: 'Как упаковать 3 сильных кейса даже на старте',
  topicThree: 'Разбор частых ошибок на первом созвоне с клиентом',
  ctaText: 'Записаться по ссылке',
  accentColor: '#6366F1',
  backgroundColor: '#0B1020',
  scenes: LIVE_ANNOUNCEMENT_DEFAULT_SCENES,
  audioUrl: '',
  audioVolume: 0.75,
};
