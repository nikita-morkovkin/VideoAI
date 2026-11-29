'use client';

import { Label } from '@/components/ui/Label';
import { sceneItemSchema, type ExtractedFieldSchema, type SceneItem } from '@videoai/templates';
import { useMemo } from 'react';
import { useController, type Control } from 'react-hook-form';
import SceneRow from './SceneRow';

type ScenesFieldProps = {
  fieldSchema: ExtractedFieldSchema;
  control: Control<Record<string, unknown>>;
  fps: number;
};

const ScenesField = ({ fieldSchema, control, fps }: ScenesFieldProps) => {
  const { field, fieldState } = useController({
    name: fieldSchema.name,
    control,
  });

  const scenes = useMemo<SceneItem[]>(() => {
    const parsed = sceneItemSchema.array().safeParse(field.value);

    return parsed.success ? parsed.data : [];
  }, [field.value]);

  const minActiveScenes = fieldSchema.meta.minActiveScenes ?? 1;
  const activeCount = scenes.filter((scene) => scene.enabled).length;
  const canDisable = activeCount > minActiveScenes;
  const errorMessage = fieldState.error?.message;

  const handleToggleScene = (sceneId: string, enabled: boolean): void => {
    if (!enabled && activeCount <= minActiveScenes) {
      return;
    }

    const nextScenes = scenes.map((scene) => {
      if (scene.id === sceneId) {
        return { ...scene, enabled };
      }

      return scene;
    });

    field.onChange(nextScenes);
  };

  const handleMoveScene = (index: number, direction: -1 | 1): void => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= scenes.length) {
      return;
    }

    const nextScenes = [...scenes];
    const current = nextScenes[index];

    nextScenes[index] = nextScenes[targetIndex];
    nextScenes[targetIndex] = current;

    field.onChange(nextScenes);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Label>{fieldSchema.meta.label}</Label>
        <span className="text-xs text-muted-foreground">
          Активно: {activeCount} из {scenes.length}
        </span>
      </div>

      {fieldSchema.meta.description && (
        <p className="text-xs text-muted-foreground">{fieldSchema.meta.description}</p>
      )}

      <div className="space-y-2">
        {scenes.map((scene, index) => (
          <SceneRow
            key={scene.id}
            scene={scene}
            index={index}
            totalCount={scenes.length}
            fps={fps}
            canDisable={canDisable}
            onToggle={handleToggleScene}
            onMove={handleMoveScene}
          />
        ))}
      </div>

      {errorMessage && <p className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
};

export default ScenesField;
