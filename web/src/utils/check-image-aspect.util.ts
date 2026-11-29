import type { ImageAspectHint } from '@videoai/templates';

export const checkImageAspectWarning = (
  width: number | null,
  height: number | null,
  expected?: ImageAspectHint,
): string | null => {
  if (!expected || !width || !height || width <= 0 || height <= 0) {
    return null;
  }

  const ratio = width / height;

  if (expected === 'portrait' && ratio > 1.05) {
    return `Загружено горизонтальное фото (${width}x${height}). Для этого слота лучше подходит вертикальное фото, края могут обрезаться.`;
  }

  if (expected === 'landscape' && ratio < 0.95) {
    return `Загружено вертикальное фото (${width}x${height}). Для этого слота лучше подходит горизонтальное фото, края могут обрезаться.`;
  }

  if (expected === 'square' && (ratio < 0.8 || ratio > 1.25)) {
    return `Фото не квадратное (${width}x${height}). В шаблоне оно будет вписано по центру с обрезкой лишних краёв.`;
  }

  return null;
};
