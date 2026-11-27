import { z } from 'zod';

export const sceneItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  enabled: z.boolean(),
  durationInFrames: z.number().int().min(30).max(900),
});

export type SceneItem = z.infer<typeof sceneItemSchema>;

export const scenesArraySchema = z
  .array(sceneItemSchema)
  .min(1, 'В шаблоне должна быть хотя бы одна сцена')
  .refine(
    (scenes) => scenes.some((scene) => scene.enabled),
    'Хотя бы одна сцена должна быть включена',
  );
