import { AdaptiveFontOptions } from '../types/adaptive-font-options.type';

export const clampText = (text: string, maxLength: number): string => {
  const normalized = text.trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd()}...`;
};

export const calculateAdaptiveFontSize = (options: AdaptiveFontOptions): number => {
  const { text, baseFontSize, minFontSize, thresholdChars, maxChars } = options;
  const length = text.trim().length;

  if (length <= thresholdChars) {
    return baseFontSize;
  }

  if (length >= maxChars) {
    return minFontSize;
  }

  const ratio = (length - thresholdChars) / (maxChars - thresholdChars);

  return Math.round(baseFontSize - ratio * (baseFontSize - minFontSize));
};

export const getLineClampStyle = (maxLines: number) => ({
  display: '-webkit-box' as const,
  WebkitLineClamp: maxLines,
  WebkitBoxOrient: 'vertical' as const,
  overflow: 'hidden' as const,
  wordBreak: 'break-word' as const,
  overflowWrap: 'anywhere' as const,
});
