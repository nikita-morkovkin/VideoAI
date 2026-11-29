import type { User } from '@videoai/database';
import type { AuthUserDto } from '@videoai/shared';

export function toAuthUser(user: User): AuthUserDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
  };
}
