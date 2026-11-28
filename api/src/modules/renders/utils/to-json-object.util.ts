import { toJsonValue } from './to-json-value.util';

import type { JsonObject } from '../types/json-object.type';

export function toJsonObject(record: Record<string, unknown>): JsonObject {
  const result: JsonObject = {};

  for (const [key, value] of Object.entries(record)) {
    if (value !== undefined) {
      result[key] = toJsonValue(value);
    }
  }

  return result;
}
