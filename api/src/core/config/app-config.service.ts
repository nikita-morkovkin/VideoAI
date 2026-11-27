import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvConfig } from './types/env-config.type';

@Injectable()
export class AppConfigService {
  public constructor(private readonly configService: ConfigService<EnvConfig, true>) {}

  public get<K extends keyof EnvConfig>(key: K): EnvConfig[K] {
    return this.configService.get(key, { infer: true });
  }
}
