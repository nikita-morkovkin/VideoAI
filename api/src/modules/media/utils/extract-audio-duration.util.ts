import { BadRequestException } from '@nestjs/common';
import { MEDIA_LIMITS } from '@videoai/shared';

export async function extractAudioDuration(buffer: Buffer, mimeType: string): Promise<number> {
  try {
    const { parseBuffer } = await import('music-metadata');

    const metadata = await parseBuffer(buffer, {
      mimeType,
      size: buffer.length,
    });

    const durationSeconds = metadata.format.duration;

    if (
      typeof durationSeconds !== 'number' ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    ) {
      throw new BadRequestException('Unable to determine audio duration');
    }

    const durationMs = Math.round(durationSeconds * 1000);

    if (durationMs > MEDIA_LIMITS.MAX_AUDIO_DURATION_MS) {
      const maxSeconds = Math.floor(MEDIA_LIMITS.MAX_AUDIO_DURATION_MS / 1000);

      throw new BadRequestException(
        `Audio duration exceeds maximum allowed limit of ${maxSeconds} seconds`,
      );
    }

    return durationMs;
  } catch (error: unknown) {
    if (error instanceof BadRequestException) {
      throw error;
    }

    throw new BadRequestException('Invalid or corrupted audio file');
  }
}
