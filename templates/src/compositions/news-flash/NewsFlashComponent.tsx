import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BackgroundAudio } from '../../components/BackgroundAudio';
import { VERTICAL_SAFE_ZONE } from '../../constants/vertical-safe-zone.constant';
import { FONT_FAMILIES } from '../../fonts/fonts';
import { calculateAdaptiveFontSize, getLineClampStyle } from '../../utils/text-fit.utils';
import type { NewsFlashProps } from './news-flash.schema';

export const NewsFlashComposition = ({
  categoryTag,
  title,
  summary,
  sourceLabel,
  showLiveDot,
  accentColor,
  coverImageUrl,
  audioUrl,
  audioVolume,
}: NewsFlashProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imageScale = interpolate(frame, [0, durationInFrames], [1.02, 1.15], {
    extrapolateRight: 'clamp',
  });

  const panelProgress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const textProgress = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 18, stiffness: 105 },
  });

  const dotOpacity = interpolate(Math.sin(frame / 5), [-1, 1], [0.35, 1]);

  const progressPercent = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: 'clamp',
  });

  const titleFontSize = calculateAdaptiveFontSize({
    text: title,
    baseFontSize: 64,
    minFontSize: 44,
    thresholdChars: 42,
    maxChars: 110,
  });

  const hasCover = coverImageUrl.trim().length > 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F172A',
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={audioUrl} volume={audioVolume} />

      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '52%',
          overflow: 'hidden',
        }}
      >
        {hasCover ? (
          <Img
            src={coverImageUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${imageScale})`,
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: `linear-gradient(135deg, ${accentColor}99 0%, #1E293B 75%)`,
              transform: `scale(${imageScale})`,
            }}
          />
        )}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0.95) 100%)',
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: VERTICAL_SAFE_ZONE.TOP,
          left: VERTICAL_SAFE_ZONE.LEFT,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '14px 26px',
          borderRadius: 16,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 1.5,
          textTransform: 'uppercase',
        }}
      >
        {showLiveDot ? (
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              opacity: dotOpacity,
            }}
          />
        ) : null}
        <span>{categoryTag}</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: VERTICAL_SAFE_ZONE.LEFT,
          right: VERTICAL_SAFE_ZONE.RIGHT,
          bottom: VERTICAL_SAFE_ZONE.BOTTOM,
          padding: 48,
          borderRadius: 36,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: '2px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          transform: `translateY(${interpolate(panelProgress, [0, 1], [120, 0])}px)`,
          opacity: panelProgress,
        }}
      >
        <div
          style={{
            width: 96,
            height: 8,
            borderRadius: 4,
            backgroundColor: accentColor,
          }}
        />

        <h1
          style={{
            margin: 0,
            color: '#F8FAFC',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: titleFontSize,
            fontWeight: 900,
            lineHeight: 1.12,
            opacity: textProgress,
            ...getLineClampStyle(4),
          }}
        >
          {title}
        </h1>

        <p
          style={{
            margin: 0,
            color: '#CBD5E1',
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.4,
            opacity: textProgress,
            ...getLineClampStyle(4),
          }}
        >
          {summary}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 12,
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            color: '#94A3B8',
            fontSize: 26,
            fontWeight: 600,
          }}
        >
          <span>{sourceLabel}</span>
          <span>9:16</span>
        </div>

        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 4,
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              backgroundColor: accentColor,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
