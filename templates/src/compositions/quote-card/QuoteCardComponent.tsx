import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BackgroundAudio } from '../../components/BackgroundAudio';
import { FONT_FAMILIES } from '../../fonts/fonts';
import { getSafeAreaStyle } from '../../utils/get-safe-area-style.util';
import { calculateAdaptiveFontSize, getLineClampStyle } from '../../utils/text-fit.utils';
import type { QuoteCardProps } from './quote-card.schema';
import { THEME_PALETTES } from './theme-palettes.constant';

export const QuoteCardComposition = ({
  quote,
  authorName,
  authorRole,
  avatarUrl,
  theme,
  audioUrl,
  audioVolume,
}: QuoteCardProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = THEME_PALETTES[theme];

  const markProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const quoteProgress = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 100 },
  });

  const lineWidth = interpolate(frame, [20, 46], [0, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const authorProgress = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const quoteFontSize = calculateAdaptiveFontSize({
    text: quote,
    baseFontSize: 64,
    minFontSize: 40,
    thresholdChars: 70,
    maxChars: 240,
  });

  const hasAvatar = avatarUrl.trim().length > 0;
  const initials = authorName.trim().slice(0, 1).toUpperCase();

  return (
    <AbsoluteFill
      style={{
        background: palette.background,
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={audioUrl} volume={audioVolume} />

      <div
        style={{
          ...getSafeAreaStyle(),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 48,
        }}
      >
        <div
          style={{
            color: palette.accent,
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 160,
            fontWeight: 900,
            lineHeight: 0.7,
            opacity: markProgress,
            transform: `scale(${interpolate(markProgress, [0, 1], [0.6, 1])})`,
          }}
        >
          “
        </div>

        <blockquote
          style={{
            margin: 0,
            color: palette.text,
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: quoteFontSize,
            fontWeight: 700,
            lineHeight: 1.25,
            opacity: quoteProgress,
            transform: `translateY(${interpolate(quoteProgress, [0, 1], [36, 0])}px)`,
            ...getLineClampStyle(7),
          }}
        >
          {quote}
        </blockquote>

        <div
          style={{
            width: lineWidth,
            height: 8,
            borderRadius: 4,
            backgroundColor: palette.accent,
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            padding: 28,
            borderRadius: 28,
            backgroundColor: palette.cardBg,
            opacity: authorProgress,
            transform: `translateY(${interpolate(authorProgress, [0, 1], [24, 0])}px)`,
          }}
        >
          {hasAvatar ? (
            <Img
              src={avatarUrl}
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                objectFit: 'cover',
                border: `4px solid ${palette.accent}`,
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                backgroundColor: palette.accent,
                color: '#09090B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_FAMILIES.DISPLAY,
                fontSize: 42,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                color: palette.text,
                fontFamily: FONT_FAMILIES.DISPLAY,
                fontSize: 36,
                fontWeight: 800,
                ...getLineClampStyle(1),
              }}
            >
              {authorName}
            </div>
            {authorRole.trim().length > 0 ? (
              <div
                style={{
                  color: palette.muted,
                  fontSize: 28,
                  fontWeight: 500,
                  ...getLineClampStyle(2),
                }}
              >
                {authorRole}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
