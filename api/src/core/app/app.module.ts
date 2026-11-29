import { Module } from '@nestjs/common';
import { AuthModule } from '../../modules/auth/auth.module';
import { HealthModule } from '../../modules/health/health.module';
import { MediaModule } from '../../modules/media/media.module';
import { RendersModule } from '../../modules/renders/renders.module';
import { StorageModule } from '../../modules/storage/storage.module';
import { AppConfigModule } from '../config/app-config.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    RedisModule,
    AuthModule,
    HealthModule,
    StorageModule,
    MediaModule,
    RendersModule,
  ],
})
export class AppModule {}
