import { createHash } from 'node:crypto';
import { stableStringify } from './stable-stringify.util';
import type { JsonObject } from '../types/json-object.type';

export function computeIdempotencyKey(
  userId: string,
  templateId: string,
  templateVersion: string,
  inputProps: JsonObject,
): string {
  const canonicalPayload = stableStringify({
    userId,
    templateId,
    templateVersion,
    inputProps,
  });

  return createHash('sha256').update(canonicalPayload).digest('hex');
}
