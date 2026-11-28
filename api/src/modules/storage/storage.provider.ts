import type { StorageUploadParams } from './types/storage-upload-params.type';
import type { StorageUploadResult } from './types/storage-upload-result.type';

export abstract class StorageProvider {
  public abstract upload(params: StorageUploadParams): Promise<StorageUploadResult>;

  public abstract delete(key: string): Promise<void>;

  public abstract getPublicUrl(key: string): string;
}
