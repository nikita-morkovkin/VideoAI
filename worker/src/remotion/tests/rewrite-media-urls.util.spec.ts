import { describe, expect, it } from 'vitest';
import { rewriteMediaUrls } from '../utils/rewrite-media-urls.util';

describe('rewriteMediaUrls', () => {
  it('rewrites nested public S3 URLs to internal proxy URLs', () => {
    const input = {
      title: 'Эфир',
      coverUrl: 'http://localhost:8080/storage/media/uploads/u1/cover.jpg',
      scenes: [
        {
          id: 'intro',
          imageUrl: 'http://localhost:8080/storage/media/uploads/u1/scene.png',
        },
      ],
      externalUrl: 'https://example.com/photo.jpg',
    };

    const result = rewriteMediaUrls(
      input,
      'http://localhost:8080/storage/',
      'http://proxy:8080/storage',
    );

    expect(result).toEqual({
      title: 'Эфир',
      coverUrl: 'http://proxy:8080/storage/media/uploads/u1/cover.jpg',
      scenes: [
        {
          id: 'intro',
          imageUrl: 'http://proxy:8080/storage/media/uploads/u1/scene.png',
        },
      ],
      externalUrl: 'https://example.com/photo.jpg',
    });
  });
});
