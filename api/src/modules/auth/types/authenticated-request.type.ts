import type { AuthUserDto } from '@videoai/shared';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: AuthUserDto;
}
