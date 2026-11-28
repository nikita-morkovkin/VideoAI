import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AppConfigService } from '../../core/config/app-config.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { SseJwtAuthGuard } from './guards/sse-jwt-auth.guard';
import { parseJwtTtl } from './utils';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [AppConfigService],
      useFactory: (appConfigService: AppConfigService) => {
        const secret = appConfigService.get('JWT_SECRET');

        const expiresIn = parseJwtTtl(appConfigService.get('JWT_EXPIRES_IN'));

        return {
          secret,
          signOptions: { expiresIn },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, SseJwtAuthGuard],
  exports: [AuthService, JwtAuthGuard, SseJwtAuthGuard, JwtModule],
})
export class AuthModule {}
