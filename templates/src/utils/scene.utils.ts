import type { SceneItem } from '../types/scene.types';

export const getEnabledScenes = (scenes: readonly SceneItem[]): SceneItem[] => {
  return scenes.filter((scene) => scene.enabled);
};

export const calculateScenesDuration = (
  scenes: readonly SceneItem[],
  fallbackFrames: number,
): number => {
  const total = scenes.reduce((sum, scene) => {
    return scene.enabled ? sum + scene.durationInFrames : sum;
  }, 0);

  return total > 0 ? total : fallbackFrames;
};
