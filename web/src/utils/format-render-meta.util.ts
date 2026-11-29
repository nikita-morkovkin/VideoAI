export const formatBytesToMb = (bytes: number | null): string => {
  if (bytes === null || bytes <= 0) {
    return '0 МБ';
  }

  const mb = bytes / (1024 * 1024);

  return `${mb.toFixed(2)} МБ`;
};

export const formatDateTime = (isoDate: string): string => {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};
