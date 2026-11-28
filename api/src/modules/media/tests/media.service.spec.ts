import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MEDIA_TYPE } from '@videoai/shared';
import sharp from 'sharp';
import { Readable } from 'stream';
import type { MediaAsset } from '../../../../generated/prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { StorageProvider } from '../../storage/storage.provider';
import type { StorageUploadParams } from '../../storage/types/storage-upload-params.type';
import type { StorageUploadResult } from '../../storage/types/storage-upload-result.type';
import { MediaService } from '../media.service';

function createMulterFile(params: {
  buffer: Buffer;
  mimetype: string;
  size?: number;
  originalname?: string;
}): Express.Multer.File {
  return {
    fieldname: 'file',
    originalname: params.originalname ?? 'photo.png',
    encoding: '7bit',
    mimetype: params.mimetype,
    size: params.size ?? params.buffer.length,
    buffer: params.buffer,
    stream: Readable.from(params.buffer),
    destination: '',
    filename: '',
    path: '',
  };
}

describe('MediaService', () => {
  const createdAt = new Date('2026-11-28T10:00:00.000Z');

  const baseAsset: MediaAsset = {
    id: 'asset-1',
    userId: 'user-1',
    type: MEDIA_TYPE.IMAGE,
    originalName: 'photo.png',
    storageKey: 'uploads/user-1/sample.png',
    mimeType: 'image/png',
    sizeBytes: 1024,
    width: 1920,
    height: 960,
    durationMs: null,
    sha256: 'abc123',
    createdAt,
  };

  let mediaService: MediaService;
  let findFirstMock: jest.Mock<Promise<MediaAsset | null>, [unknown]>;
  let createMock: jest.Mock<
    Promise<MediaAsset>,
    [
      {
        data: {
          userId: string;
          type: MediaAsset['type'];
          originalName: string;
          storageKey: string;
          mimeType: string;
          sizeBytes: number;
          width: number | null;
          height: number | null;
          durationMs: number | null;
          sha256: string;
        };
      },
    ]
  >;
  let uploadStorageMock: jest.Mock<Promise<StorageUploadResult>, [StorageUploadParams]>;
  let deleteStorageMock: jest.Mock<Promise<void>, [string]>;
  let getPublicUrlMock: jest.Mock<string, [string]>;

  beforeEach(async () => {
    findFirstMock = jest.fn<Promise<MediaAsset | null>, [unknown]>(() => Promise.resolve(null));

    createMock = jest.fn(
      (args: {
        data: {
          userId: string;
          type: MediaAsset['type'];
          originalName: string;
          storageKey: string;
          mimeType: string;
          sizeBytes: number;
          width: number | null;
          height: number | null;
          durationMs: number | null;
          sha256: string;
        };
      }): Promise<MediaAsset> =>
        Promise.resolve({
          id: 'asset-new',
          ...args.data,
          createdAt,
        }),
    );

    uploadStorageMock = jest.fn((params: StorageUploadParams): Promise<StorageUploadResult> =>
      Promise.resolve({
        key: params.key,
        publicUrl: `http://localhost:8080/storage/media/${params.key}`,
      }),
    );

    deleteStorageMock = jest.fn<Promise<void>, [string]>(() => Promise.resolve());

    getPublicUrlMock = jest.fn(
      (key: string): string => `http://localhost:8080/storage/media/${key}`,
    );

    const moduleRef = await Test.createTestingModule({
      providers: [
        MediaService,
        {
          provide: PrismaService,
          useValue: {
            mediaAsset: {
              findFirst: findFirstMock,
              create: createMock,
            },
          },
        },
        {
          provide: StorageProvider,
          useValue: {
            upload: uploadStorageMock,
            delete: deleteStorageMock,
            getPublicUrl: getPublicUrlMock,
          },
        },
      ],
    }).compile();

    mediaService = moduleRef.get(MediaService);
  });

  it('rejects upload when file is missing', async () => {
    await expect(mediaService.upload('user-1', undefined)).rejects.toThrow(BadRequestException);
  });

  it('rejects unsupported MIME types', async () => {
    const file = createMulterFile({
      buffer: Buffer.from('not-an-image'),
      mimetype: 'application/pdf',
      originalname: 'doc.pdf',
    });

    await expect(mediaService.upload('user-1', file)).rejects.toThrow(BadRequestException);

    expect(uploadStorageMock).not.toHaveBeenCalled();
  });

  it('rejects a 30 MB image with PayloadTooLargeException before processing', async () => {
    const thirtyMbBytes = 30 * 1024 * 1024;

    const file = createMulterFile({
      buffer: Buffer.alloc(16),
      mimetype: 'image/jpeg',
      size: thirtyMbBytes,
      originalname: 'huge-photo.jpg',
    });

    await expect(mediaService.upload('user-1', file)).rejects.toThrow(PayloadTooLargeException);

    expect(uploadStorageMock).not.toHaveBeenCalled();

    expect(createMock).not.toHaveBeenCalled();
  });

  it('normalizes oversized image dimensions and persists width and height', async () => {
    const largeImageBuffer = await sharp({
      create: {
        width: 2400,
        height: 1200,
        channels: 3,
        background: { r: 20, g: 120, b: 220 },
      },
    })
      .png()
      .toBuffer();

    const file = createMulterFile({
      buffer: largeImageBuffer,
      mimetype: 'image/png',
      originalname: 'speaker.png',
    });

    const result = await mediaService.upload('user-1', file);

    expect(result.type).toBe(MEDIA_TYPE.IMAGE);

    expect(result.width).toBe(1920);

    expect(result.height).toBe(960);

    expect(result.url).toContain('http://localhost:8080/storage/media/uploads/user-1/');

    expect(uploadStorageMock).toHaveBeenCalledTimes(1);

    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it('reuses existing asset when SHA-256 matches for the same user', async () => {
    const smallImageBuffer = await sharp({
      create: {
        width: 400,
        height: 400,
        channels: 3,
        background: { r: 100, g: 100, b: 100 },
      },
    })
      .png()
      .toBuffer();

    findFirstMock.mockResolvedValueOnce(baseAsset);

    const file = createMulterFile({
      buffer: smallImageBuffer,
      mimetype: 'image/png',
      originalname: 'duplicate.png',
    });

    const result = await mediaService.upload('user-1', file);

    expect(result.id).toBe(baseAsset.id);

    expect(uploadStorageMock).not.toHaveBeenCalled();

    expect(createMock).not.toHaveBeenCalled();
  });
});
