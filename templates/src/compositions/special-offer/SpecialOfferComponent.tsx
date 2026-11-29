import {
  AbsoluteFill,
  Img,
  Series,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BackgroundAudio } from '../../components/BackgroundAudio';
import { FONT_FAMILIES } from '../../fonts/fonts';
import { getSafeAreaStyle } from '../../utils/get-safe-area-style.util';
import { getEnabledScenes } from '../../utils/scene.utils';
import { calculateAdaptiveFontSize, getLineClampStyle } from '../../utils/text-fit.utils';
import type { SpecialOfferProps } from './special-offer.schema';

const HeroScene = ({
  promoBadge,
  discountLabel,
  offerTitle,
  coverImageUrl,
  accentColor,
}: Pick<
  SpecialOfferProps,
  'promoBadge' | 'discountLabel' | 'offerTitle' | 'coverImageUrl' | 'accentColor'
>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 15, stiffness: 115 } });
  const hasCover = coverImageUrl.trim().length > 0;
  const titleSize = calculateAdaptiveFontSize({
    text: offerTitle,
    baseFontSize: 64,
    minFontSize: 42,
    thresholdChars: 28,
    maxChars: 80,
  });

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        gap: 36,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [36, 0])}px)`,
      }}
    >
      <span
        style={{
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 1.5,
        }}
      >
        {promoBadge}
      </span>

      {hasCover ? (
        <div
          style={{
            position: 'relative',
            width: 440,
            height: 440,
            borderRadius: 40,
            overflow: 'hidden',
            border: `6px solid ${accentColor}`,
          }}
        >
          <Img src={coverImageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              right: 20,
              bottom: 20,
              padding: '14px 26px',
              borderRadius: 20,
              backgroundColor: accentColor,
              color: '#FFFFFF',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 48,
              fontWeight: 900,
            }}
          >
            {discountLabel}
          </div>
        </div>
      ) : (
        <div
          style={{
            padding: '28px 56px',
            borderRadius: 36,
            border: `4px solid ${accentColor}`,
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            color: accentColor,
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 132,
            fontWeight: 900,
            lineHeight: 1,
          }}
        >
          {discountLabel}
        </div>
      )}

      <h1
        style={{
          margin: 0,
          color: '#FAFAFA',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: titleSize,
          fontWeight: 900,
          lineHeight: 1.15,
          ...getLineClampStyle(3),
        }}
      >
        {offerTitle}
      </h1>
    </div>
  );
};

const PriceOfferScene = ({
  oldPrice,
  newPrice,
  discountLabel,
  offerDetails,
  accentColor,
}: Pick<
  SpecialOfferProps,
  'oldPrice' | 'newPrice' | 'discountLabel' | 'offerDetails' | 'accentColor'
>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardProgress = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const detailsProgress = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 36,
      }}
    >
      <div
        style={{
          padding: 44,
          borderRadius: 36,
          backgroundColor: 'rgba(255, 255, 255, 0.07)',
          border: `3px solid ${accentColor}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          opacity: cardProgress,
          transform: `translateY(${interpolate(cardProgress, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <span
            style={{
              color: '#94A3B8',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 40,
              fontWeight: 700,
              textDecoration: 'line-through',
            }}
          >
            {oldPrice}
          </span>
          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: accentColor,
              color: '#FFFFFF',
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            {discountLabel}
          </span>
        </div>

        <div
          style={{
            color: '#FFFFFF',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1.05,
          }}
        >
          {newPrice}
        </div>
      </div>

      <div
        style={{
          padding: 36,
          borderRadius: 32,
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          color: '#E2E8F0',
          fontSize: 36,
          lineHeight: 1.4,
          opacity: detailsProgress,
          transform: `translateY(${interpolate(detailsProgress, [0, 1], [24, 0])}px)`,
          ...getLineClampStyle(4),
        }}
      >
        {offerDetails}
      </div>
    </div>
  );
};

const BonusesScene = ({
  bonusFirst,
  bonusSecond,
  bonusThird,
  accentColor,
}: Pick<SpecialOfferProps, 'bonusFirst' | 'bonusSecond' | 'bonusThird' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [bonusFirst, bonusSecond, bonusThird];

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div
        style={{
          color: accentColor,
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 36,
          fontWeight: 900,
          letterSpacing: 1,
          marginBottom: 8,
        }}
      >
        ЧТО ВХОДИТ В ПРЕДЛОЖЕНИЕ
      </div>

      {items.map((item, index) => {
        const itemProgress = spring({
          frame: Math.max(0, frame - index * 10),
          fps,
          config: { damping: 16, stiffness: 115 },
        });

        return (
          <div
            key={index}
            style={{
              padding: 32,
              borderRadius: 28,
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              borderLeft: `8px solid ${accentColor}`,
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              opacity: itemProgress,
              transform: `translateX(${interpolate(itemProgress, [0, 1], [-32, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 999,
                backgroundColor: accentColor,
                color: '#FFFFFF',
                fontFamily: FONT_FAMILIES.DISPLAY,
                fontSize: 30,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {index + 1}
            </div>
            <div
              style={{
                color: '#F8FAFC',
                fontSize: 34,
                fontWeight: 600,
                lineHeight: 1.3,
                ...getLineClampStyle(2),
              }}
            >
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const CtaScene = ({
  newPrice,
  deadlineText,
  ctaText,
  accentColor,
}: Pick<SpecialOfferProps, 'newPrice' | 'deadlineText' | 'ctaText' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        gap: 40,
      }}
    >
      <div
        style={{
          color: accentColor,
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 72,
          fontWeight: 900,
        }}
      >
        {newPrice}
      </div>

      <div
        style={{
          color: '#E2E8F0',
          fontSize: 38,
          fontWeight: 600,
          lineHeight: 1.35,
          ...getLineClampStyle(2),
        }}
      >
        {deadlineText}
      </div>

      <div
        style={{
          padding: '32px 56px',
          borderRadius: 28,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 38,
          fontWeight: 900,
          transform: `scale(${interpolate(scale, [0, 1], [0.85, 1])})`,
          boxShadow: `0 24px 64px ${accentColor}66`,
        }}
      >
        {ctaText}
      </div>
    </div>
  );
};

export const SpecialOfferComposition = (props: SpecialOfferProps) => {
  const activeScenes = getEnabledScenes(props.scenes);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: props.backgroundColor,
        backgroundImage: `radial-gradient(circle at 50% 12%, ${props.accentColor}38 0%, transparent 56%)`,
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={props.audioUrl} volume={props.audioVolume} />

      <Series>
        {activeScenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
            {scene.id === 'hero' ? <HeroScene {...props} /> : null}
            {scene.id === 'price-offer' ? <PriceOfferScene {...props} /> : null}
            {scene.id === 'bonuses' ? <BonusesScene {...props} /> : null}
            {scene.id === 'cta' ? <CtaScene {...props} /> : null}
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
