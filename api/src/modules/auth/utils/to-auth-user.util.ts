import type { AuthUserDto } from '@videoai/shared';
import type { User } from '../../../../generated/prisma/client';

export function toAuthUser(user: User): AuthUserDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
  };
}
