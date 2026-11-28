import type { JsonValue } from '../types/json-value.type';

export function stableStringify(value: JsonValue): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    const serializedItems = value.map((item) => stableStringify(item));

    return `[${serializedItems.join(',')}]`;
  }

  const sortedKeys = Object.keys(value).sort();

  const serializedEntries = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`,
  );

  return `{${serializedEntries.join(',')}}`;
}
