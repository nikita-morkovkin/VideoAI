import { UnauthorizedException } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type { AuthUserDto } from '@videoai/shared';
import type { User } from '../../../../generated/prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const createdAt = new Date('2026-11-28T10:00:00.000Z');

  const existingUser: User = {
    id: 'user-1',
    email: 'editor@videoai.local',
    passwordHash: 'hashed-password',
    name: 'Editor',
    createdAt,
    updatedAt: createdAt,
  };

  let guard: JwtAuthGuard;
  let verifyAsyncMock: jest.Mock<Promise<{ sub: string; email: string }>, [string]>;
  let findUniqueMock: jest.Mock<Promise<User | null>, [{ where: { id: string } }]>;

  beforeEach(async () => {
    verifyAsyncMock = jest.fn<Promise<{ sub: string; email: string }>, [string]>(() =>
      Promise.resolve({
        sub: existingUser.id,
        email: existingUser.email,
      }),
    );

    findUniqueMock = jest.fn<Promise<User | null>, [{ where: { id: string } }]>(() =>
      Promise.resolve(existingUser),
    );

    const moduleRef = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: JwtService,
          useValue: {
            verifyAsync: verifyAsyncMock,
          },
        },
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: findUniqueMock,
            },
          },
        },
      ],
    }).compile();

    guard = moduleRef.get(JwtAuthGuard);
  });

  it('rejects requests without Authorization header', async () => {
    const request: {
      headers: Record<string, string | undefined>;
      user?: AuthUserDto;
    } = {
      headers: {},
    };

    const context = new ExecutionContextHost([request]);

    context.setType('http');

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects requests when token verification fails', async () => {
    verifyAsyncMock.mockRejectedValueOnce(new Error('jwt expired'));

    const request: {
      headers: Record<string, string | undefined>;
      user?: AuthUserDto;
    } = {
      headers: {
        authorization: 'Bearer expired-token',
      },
    };

    const context = new ExecutionContextHost([request]);

    context.setType('http');

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects requests when user no longer exists in database', async () => {
    findUniqueMock.mockResolvedValueOnce(null);

    const request: {
      headers: Record<string, string | undefined>;
      user?: AuthUserDto;
    } = {
      headers: {
        authorization: 'Bearer valid-token',
      },
    };

    const context = new ExecutionContextHost([request]);

    context.setType('http');

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('attaches AuthUserDto to request and allows access for valid token', async () => {
    const request: {
      headers: Record<string, string | undefined>;
      user?: AuthUserDto;
    } = {
      headers: {
        authorization: 'Bearer valid-token',
      },
    };

    const context = new ExecutionContextHost([request]);

    context.setType('http');

    const allowed = await guard.canActivate(context);

    expect(allowed).toBe(true);

    expect(request.user).toEqual({
      id: existingUser.id,
      email: existingUser.email,
      name: existingUser.name,
      createdAt: createdAt.toISOString(),
    });
  });
});
