import type { UploadRenderResult } from './types/upload-render-result.type';

export abstract class StorageProvider {
  public abstract uploadRenderFile(
    storageKey: string,
    filePath: string,
  ): Promise<UploadRenderResult>;

  public abstract destroy(): void;
}
