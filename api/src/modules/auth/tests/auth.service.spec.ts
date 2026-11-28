import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import type { User } from '../../../../generated/prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { AuthService } from '../auth.service';

describe('AuthService', () => {
  const createdAt = new Date('2026-11-28T10:00:00.000Z');

  const baseUser: User = {
    id: 'user-1',
    email: 'editor@videoai.local',
    passwordHash: 'hashed-password',
    name: 'Editor',
    createdAt,
    updatedAt: createdAt,
  };

  let authService: AuthService;
  let findUniqueMock: jest.Mock<Promise<User | null>, [{ where: { email: string } }]>;
  let createMock: jest.Mock<
    Promise<User>,
    [{ data: { email: string; passwordHash: string; name: string | null } }]
  >;
  let signAsyncMock: jest.Mock<Promise<string>, [{ sub: string; email: string }]>;

  beforeEach(async () => {
    findUniqueMock = jest.fn<Promise<User | null>, [{ where: { email: string } }]>(() =>
      Promise.resolve(null),
    );

    createMock = jest.fn(
      (args: {
        data: { email: string; passwordHash: string; name: string | null };
      }): Promise<User> =>
        Promise.resolve({
          ...baseUser,
          email: args.data.email,
          passwordHash: args.data.passwordHash,
          name: args.data.name,
        }),
    );

    signAsyncMock = jest.fn<Promise<string>, [{ sub: string; email: string }]>(() =>
      Promise.resolve('jwt-access-token'),
    );

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: findUniqueMock,
              create: createMock,
            },
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: signAsyncMock,
          },
        },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
  });

  it('registers a new user with normalized email and hashed password', async () => {
    const response = await authService.register({
      email: '  Editor@VideoAI.Local ',
      password: 'StrongPassword123',
      name: 'Editor',
    });

    expect(response.accessToken).toBe('jwt-access-token');

    expect(response.user).toEqual({
      id: 'user-1',
      email: 'editor@videoai.local',
      name: 'Editor',
      createdAt: createdAt.toISOString(),
    });

    const createPayload = createMock.mock.calls[0]?.[0];

    expect(createPayload?.data.email).toBe('editor@videoai.local');

    expect(createPayload?.data.passwordHash).not.toBe('StrongPassword123');

    expect(signAsyncMock).toHaveBeenCalledWith({
      sub: 'user-1',
      email: 'editor@videoai.local',
    });
  });

  it('throws ConflictException when registering an existing email', async () => {
    findUniqueMock.mockResolvedValueOnce(baseUser);

    await expect(
      authService.register({
        email: 'editor@videoai.local',
        password: 'StrongPassword123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(createMock).not.toHaveBeenCalled();
  });

  it('authenticates an existing user with valid credentials', async () => {
    const passwordHash = await hash('StrongPassword123', 4);

    findUniqueMock.mockResolvedValueOnce({
      ...baseUser,
      passwordHash,
    });

    const response = await authService.login({
      email: 'EDITOR@videoai.local',
      password: 'StrongPassword123',
    });

    expect(response.accessToken).toBe('jwt-access-token');

    expect(response.user.id).toBe('user-1');
  });

  it('throws UnauthorizedException when password does not match', async () => {
    const passwordHash = await hash('StrongPassword123', 4);

    findUniqueMock.mockResolvedValueOnce({
      ...baseUser,
      passwordHash,
    });

    await expect(
      authService.login({
        email: 'editor@videoai.local',
        password: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(signAsyncMock).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException when user is not found', async () => {
    findUniqueMock.mockResolvedValueOnce(null);

    await expect(
      authService.login({
        email: 'missing@videoai.local',
        password: 'StrongPassword123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
