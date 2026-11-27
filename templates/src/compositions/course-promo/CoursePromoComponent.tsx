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
import type { CoursePromoProps } from './course-promo.schema';

const HookScene = ({
  courseLabel,
  courseTitle,
  tagline,
  coverImageUrl,
  accentColor,
}: Pick<
  CoursePromoProps,
  'courseLabel' | 'courseTitle' | 'tagline' | 'coverImageUrl' | 'accentColor'
>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const hasCover = coverImageUrl.trim().length > 0;

  const titleSize = calculateAdaptiveFontSize({
    text: courseTitle,
    baseFontSize: 72,
    minFontSize: 48,
    thresholdChars: 28,
    maxChars: 90,
  });

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 36,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [36, 0])}px)`,
      }}
    >
      <span
        style={{
          alignSelf: 'flex-start',
          padding: '12px 26px',
          borderRadius: 14,
          backgroundColor: accentColor,
          color: '#09090B',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 1.5,
        }}
      >
        {courseLabel}
      </span>

      <div
        style={{
          width: '100%',
          height: 480,
          borderRadius: 32,
          overflow: 'hidden',
          border: `3px solid ${accentColor}88`,
          background: `linear-gradient(135deg, ${accentColor}55 0%, rgba(255,255,255,0.06) 100%)`,
        }}
      >
        {hasCover ? (
          <Img src={coverImageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null}
      </div>

      <h1
        style={{
          margin: 0,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: titleSize,
          fontWeight: 900,
          lineHeight: 1.1,
          ...getLineClampStyle(4),
        }}
      >
        {courseTitle}
      </h1>

      <p
        style={{
          margin: 0,
          color: '#D1D5DB',
          fontSize: 34,
          lineHeight: 1.38,
          ...getLineClampStyle(3),
        }}
      >
        {tagline}
      </p>
    </div>
  );
};

const BenefitsScene = ({
  benefitOne,
  benefitTwo,
  benefitThree,
  accentColor,
}: Pick<CoursePromoProps, 'benefitOne' | 'benefitTwo' | 'benefitThree' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const benefits = [benefitOne, benefitTwo, benefitThree];

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      <div
        style={{
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 56,
          fontWeight: 900,
        }}
      >
        Что вы получите
      </div>

      {benefits.map((text, index) => {
        const progress = spring({
          frame: Math.max(0, frame - index * 9),
          fps,
          config: { damping: 16, stiffness: 115 },
        });

        return (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              padding: 32,
              borderRadius: 28,
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              opacity: progress,
              transform: `translateY(${interpolate(progress, [0, 1], [30, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                backgroundColor: accentColor,
                color: '#09090B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_FAMILIES.DISPLAY,
                fontSize: 28,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              ✓
            </div>
            <div
              style={{
                color: '#F9FAFB',
                fontSize: 34,
                fontWeight: 600,
                lineHeight: 1.32,
                ...getLineClampStyle(3),
              }}
            >
              {text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DetailsScene = ({
  durationLabel,
  startDateLabel,
  accentColor,
}: Pick<CoursePromoProps, 'durationLabel' | 'startDateLabel' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 15, stiffness: 110 } });

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 36,
        opacity: progress,
      }}
    >
      <div
        style={{
          color: accentColor,
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 30,
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: 2,
        }}
      >
        Формат обучения
      </div>

      <div
        style={{
          padding: 44,
          borderRadius: 36,
          backgroundColor: 'rgba(255, 255, 255, 0.07)',
          border: `2px solid ${accentColor}66`,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ color: '#9CA3AF', fontSize: 28, fontWeight: 600 }}>Продолжительность</div>
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 54,
            fontWeight: 900,
          }}
        >
          {durationLabel}
        </div>
      </div>

      <div
        style={{
          padding: 44,
          borderRadius: 36,
          backgroundColor: 'rgba(255, 255, 255, 0.07)',
          border: `2px solid ${accentColor}66`,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ color: '#9CA3AF', fontSize: 28, fontWeight: 600 }}>Ближайший поток</div>
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 54,
            fontWeight: 900,
          }}
        >
          {startDateLabel}
        </div>
      </div>
    </div>
  );
};

const OfferScene = ({
  courseTitle,
  priceText,
  ctaText,
  accentColor,
}: Pick<CoursePromoProps, 'courseTitle' | 'priceText' | 'ctaText' | 'accentColor'>) => {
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
          color: '#D1D5DB',
          fontSize: 34,
          fontWeight: 600,
          ...getLineClampStyle(2),
        }}
      >
        {courseTitle}
      </div>

      <div
        style={{
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 68,
          fontWeight: 900,
        }}
      >
        {priceText}
      </div>

      <div
        style={{
          padding: '32px 56px',
          borderRadius: 28,
          backgroundColor: accentColor,
          color: '#09090B',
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

export const CoursePromoComposition = (props: CoursePromoProps) => {
  const activeScenes = getEnabledScenes(props.scenes);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: props.backgroundColor,
        backgroundImage: `radial-gradient(circle at 20% 85%, ${props.accentColor}33 0%, transparent 55%)`,
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={props.audioUrl} volume={props.audioVolume} />

      <Series>
        {activeScenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
            {scene.id === 'hook' ? <HookScene {...props} /> : null}
            {scene.id === 'benefits' ? <BenefitsScene {...props} /> : null}
            {scene.id === 'details' ? <DetailsScene {...props} /> : null}
            {scene.id === 'offer' ? <OfferScene {...props} /> : null}
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
