import type { RenderProgressEvent } from '@videoai/shared';
import { renderProgressEventSchema } from '../schemas';

export function parseRenderProgressEvent(rawMessage: string): RenderProgressEvent | null {
  try {
    const parsedJson: unknown = JSON.parse(rawMessage);

    const parsed = renderProgressEventSchema.safeParse(parsedJson);

    if (!parsed.success) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}
