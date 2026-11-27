import { Html5Audio } from 'remotion';

interface BackgroundAudioProps {
  src?: string;
  volume?: number;
}

export const BackgroundAudio = ({ src, volume = 0.8 }: BackgroundAudioProps) => {
  const normalizedSrc = src?.trim();

  if (!normalizedSrc) {
    return null;
  }

  return <Html5Audio src={normalizedSrc} volume={volume} />;
};
