import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../../core/prisma/prisma.service';
import type { AuthResponseDto } from '@videoai/shared';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { JwtPayload } from './types/jwt-payload.type';
import { BCRYPT_ROUNDS } from './constants/bcrypt-rounds.constant';
import { toAuthUser } from './utils/to-auth-user.util';

@Injectable()
export class AuthService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  public async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const normalizedEmail = this.normalizeEmail(dto.email);

    const existingUser = await this.prismaService.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.prismaService.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: dto.name ?? null,
      },
    });

    const accessToken = await this.signAccessToken(user.id, user.email);

    return {
      accessToken,
      user: toAuthUser(user),
    };
  }

  public async login(dto: LoginDto): Promise<AuthResponseDto> {
    const normalizedEmail = this.normalizeEmail(dto.email);

    const user = await this.prismaService.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.signAccessToken(user.id, user.email);

    return {
      accessToken,
      user: toAuthUser(user),
    };
  }

  private async signAccessToken(userId: string, email: string): Promise<string> {
    const payload: JwtPayload = {
      sub: userId,
      email,
    };

    return this.jwtService.signAsync(payload);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
