export const formatFramesToSeconds = (frames: number, fps: number): string => {
  if (fps <= 0) {
    return '0 сек';
  }

  const seconds = Math.round((frames / fps) * 10) / 10;

  return `${seconds} сек`;
};

export const formatMsToSeconds = (ms: number | null): string => {
  if (ms === null || ms <= 0) {
    return '0 сек';
  }

  const totalSeconds = Math.ceil(ms / 1000);

  if (totalSeconds < 60) {
    return `${totalSeconds} сек`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const remainderSeconds = totalSeconds % 60;

  return `${minutes} мин ${remainderSeconds} сек`;
};
