export function getFileExtension(mimeType: string): string {
  switch (mimeType) {
    case 'image/jpeg': {
      return 'jpg';
    }

    case 'image/png': {
      return 'png';
    }

    case 'image/webp': {
      return 'webp';
    }

    case 'audio/mpeg': {
      return 'mp3';
    }

    case 'audio/wav': {
      return 'wav';
    }

    case 'audio/mp4': {
      return 'm4a';
    }

    case 'audio/aac': {
      return 'aac';
    }

    case 'audio/ogg': {
      return 'ogg';
    }

    case 'video/mp4': {
      return 'mp4';
    }

    case 'video/webm': {
      return 'webm';
    }

    default: {
      return 'bin';
    }
  }
}
