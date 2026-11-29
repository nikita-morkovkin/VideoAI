export function rewriteMediaUrls(
  input: Record<string, unknown>,
  publicBaseUrl: string,
  internalBaseUrl: string,
): Record<string, unknown> {
  const normalizedPublic = publicBaseUrl.replace(/\/+$/, '');
  const normalizedInternal = internalBaseUrl.replace(/\/+$/, '');

  const rewriteValue = (value: unknown): unknown => {
    if (typeof value === 'string') {
      if (value.startsWith(normalizedPublic)) {
        return `${normalizedInternal}${value.slice(normalizedPublic.length)}`;
      }

      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => rewriteValue(item));
    }

    if (value !== null && typeof value === 'object') {
      const nested: Record<string, unknown> = {};

      for (const [key, entryValue] of Object.entries(value)) {
        nested[key] = rewriteValue(entryValue);
      }

      return nested;
    }

    return value;
  };

  const result: Record<string, unknown> = {};

  for (const [key, entryValue] of Object.entries(input)) {
    result[key] = rewriteValue(entryValue);
  }

  return result;
}
