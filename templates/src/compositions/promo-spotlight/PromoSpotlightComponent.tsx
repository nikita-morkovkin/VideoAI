import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BackgroundAudio } from '../../components/BackgroundAudio';
import { FONT_FAMILIES } from '../../fonts/fonts';
import { getSafeAreaStyle } from '../../utils/get-safe-area-style.util';
import { calculateAdaptiveFontSize, getLineClampStyle } from '../../utils/text-fit.utils';
import type { PromoSpotlightProps } from './promo-spotlight.schema';

export const PromoSpotlightComposition = ({
  badge,
  headline,
  subheadline,
  ctaText,
  accentColor,
  backgroundImageUrl,
  audioUrl,
  audioVolume,
}: PromoSpotlightProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1, 1.12], {
    extrapolateRight: 'clamp',
  });

  const badgeProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const headlineProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const bodyProgress = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const ctaProgress = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 12, stiffness: 130 },
  });

  const headlineFontSize = calculateAdaptiveFontSize({
    text: headline,
    baseFontSize: 82,
    minFontSize: 52,
    thresholdChars: 28,
    maxChars: 90,
  });

  const hasImage = backgroundImageUrl.trim().length > 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#09090B',
        fontFamily: FONT_FAMILIES.BODY,
        overflow: 'hidden',
      }}
    >
      <BackgroundAudio src={audioUrl} volume={audioVolume} />

      {hasImage ? (
        <AbsoluteFill style={{ transform: `scale(${bgScale})` }}>
          <Img
            src={backgroundImageUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 20% 20%, ${accentColor}55 0%, #09090B 65%)`,
            transform: `scale(${bgScale})`,
          }}
        />
      )}

      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(9,9,11,0.45) 0%, rgba(9,9,11,0.72) 55%, rgba(9,9,11,0.92) 100%)',
        }}
      />

      <div
        style={{
          ...getSafeAreaStyle(),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            opacity: badgeProgress,
            transform: `translateY(${interpolate(badgeProgress, [0, 1], [-24, 0])}px)`,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '14px 28px',
              borderRadius: 999,
              backgroundColor: accentColor,
              color: '#FFFFFF',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {badge}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
          <h1
            style={{
              margin: 0,
              color: '#FFFFFF',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: headlineFontSize,
              fontWeight: 900,
              lineHeight: 1.08,
              opacity: headlineProgress,
              transform: `translateY(${interpolate(headlineProgress, [0, 1], [44, 0])}px)`,
              ...getLineClampStyle(4),
            }}
          >
            {headline}
          </h1>

          <p
            style={{
              margin: 0,
              color: '#E4E4E7',
              fontSize: 38,
              fontWeight: 500,
              lineHeight: 1.38,
              opacity: bodyProgress,
              transform: `translateY(${interpolate(bodyProgress, [0, 1], [32, 0])}px)`,
              ...getLineClampStyle(4),
            }}
          >
            {subheadline}
          </p>
        </div>

        <div
          style={{
            opacity: ctaProgress,
            transform: `scale(${interpolate(ctaProgress, [0, 1], [0.9, 1])})`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '26px 48px',
              borderRadius: 24,
              backgroundColor: '#FFFFFF',
              color: '#09090B',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 34,
              fontWeight: 800,
              boxShadow: `0 18px 48px ${accentColor}66`,
            }}
          >
            {ctaText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
