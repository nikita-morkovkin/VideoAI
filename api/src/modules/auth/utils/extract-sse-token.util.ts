import type { Request } from 'express';
import { extractBearerToken } from './extract-bearer-token.util';

export function extractSseToken(request: Request): string | null {
  const headerToken = extractBearerToken(request);

  if (headerToken) {
    return headerToken;
  }

  const queryToken = request.query.token;

  if (typeof queryToken === 'string' && queryToken.trim().length > 0) {
    return queryToken.trim();
  }

  return null;
}
