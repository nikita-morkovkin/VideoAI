import { Module } from '@nestjs/common';
import { AuthModule } from '../../modules/auth/auth.module';
import { HealthModule } from '../../modules/health/health.module';
import { AppConfigModule } from '../config/app-config.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [AppConfigModule, PrismaModule, RedisModule, AuthModule, HealthModule],
})
export class AppModule {}
