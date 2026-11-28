import { Global, Module } from '@nestjs/common';

import { S3StorageService } from './s3-storage.service';
import { StorageProvider } from './storage.provider';

@Global()
@Module({
  providers: [
    {
      provide: StorageProvider,
      useClass: S3StorageService,
    },
  ],
  exports: [StorageProvider],
})
export class StorageModule {}
