import { isPlainRecord } from './is-plain-record.util';

import type { JsonObject } from '../types/json-object.type';
import type { JsonValue } from '../types/json-value.type';

export function toJsonValue(value: unknown): JsonValue {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (Array.isArray(value)) {
    return value.map((item) => toJsonValue(item));
  }

  if (isPlainRecord(value)) {
    const result: JsonObject = {};

    for (const [key, entryValue] of Object.entries(value)) {
      if (entryValue !== undefined) {
        result[key] = toJsonValue(entryValue);
      }
    }

    return result;
  }

  return null;
}
