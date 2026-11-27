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
import type { StudentCaseProps } from './student-case.schema';

const HeroScene = ({
  caseBadge,
  studentName,
  studentCourse,
  studentPhotoUrl,
  accentColor,
}: Pick<
  StudentCaseProps,
  'caseBadge' | 'studentName' | 'studentCourse' | 'studentPhotoUrl' | 'accentColor'
>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const hasPhoto = studentPhotoUrl.trim().length > 0;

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
          color: '#09090B',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 1.5,
        }}
      >
        {caseBadge}
      </span>

      <div
        style={{
          width: 440,
          height: 440,
          borderRadius: 999,
          overflow: 'hidden',
          border: `6px solid ${accentColor}`,
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {hasPhoto ? (
          <Img
            src={studentPhotoUrl}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 150,
              fontWeight: 900,
              color: accentColor,
            }}
          >
            {studentName.trim().slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>

      <h1
        style={{
          margin: 0,
          color: '#FAFAFA',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 64,
          fontWeight: 900,
          ...getLineClampStyle(2),
        }}
      >
        {studentName}
      </h1>

      <div
        style={{
          color: '#A1A1AA',
          fontSize: 34,
          lineHeight: 1.35,
          ...getLineClampStyle(2),
        }}
      >
        {studentCourse}
      </div>
    </div>
  );
};

const BeforeAfterScene = ({
  beforeText,
  afterText,
  highlightMetric,
  accentColor,
}: Pick<StudentCaseProps, 'beforeText' | 'afterText' | 'highlightMetric' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beforeProgress = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const afterProgress = spring({
    frame: Math.max(0, frame - 14),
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
        gap: 32,
      }}
    >
      <div
        style={{
          padding: 36,
          borderRadius: 32,
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          opacity: beforeProgress,
          transform: `translateY(${interpolate(beforeProgress, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            color: '#A1A1AA',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          ДО ОБУЧЕНИЯ
        </div>
        <div
          style={{
            color: '#E4E4E7',
            fontSize: 34,
            lineHeight: 1.35,
            ...getLineClampStyle(3),
          }}
        >
          {beforeText}
        </div>
      </div>

      <div
        style={{
          padding: 36,
          borderRadius: 32,
          backgroundColor: 'rgba(255, 255, 255, 0.09)',
          border: `3px solid ${accentColor}`,
          opacity: afterProgress,
          transform: `translateY(${interpolate(afterProgress, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            color: accentColor,
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          ПОСЛЕ ОБУЧЕНИЯ
        </div>
        <div
          style={{
            color: '#FFFFFF',
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.35,
            marginBottom: 24,
            ...getLineClampStyle(3),
          }}
        >
          {afterText}
        </div>
        <div
          style={{
            color: accentColor,
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 58,
            fontWeight: 900,
          }}
        >
          {highlightMetric}
        </div>
      </div>
    </div>
  );
};

const QuoteScene = ({
  quote,
  studentName,
  accentColor,
}: Pick<StudentCaseProps, 'quote' | 'studentName' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });

  const quoteSize = calculateAdaptiveFontSize({
    text: quote,
    baseFontSize: 58,
    minFontSize: 38,
    thresholdChars: 70,
    maxChars: 220,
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
      }}
    >
      <div
        style={{
          color: accentColor,
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 150,
          fontWeight: 900,
          lineHeight: 0.7,
        }}
      >
        “
      </div>
      <blockquote
        style={{
          margin: 0,
          color: '#FAFAFA',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: quoteSize,
          fontWeight: 700,
          lineHeight: 1.28,
          ...getLineClampStyle(7),
        }}
      >
        {quote}
      </blockquote>
      <div
        style={{
          color: '#A1A1AA',
          fontSize: 32,
          fontWeight: 600,
        }}
      >
        — {studentName}
      </div>
    </div>
  );
};

const CtaScene = ({
  highlightMetric,
  ctaText,
  accentColor,
}: Pick<StudentCaseProps, 'highlightMetric' | 'ctaText' | 'accentColor'>) => {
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
        gap: 44,
      }}
    >
      <div
        style={{
          color: accentColor,
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 64,
          fontWeight: 900,
        }}
      >
        {highlightMetric}
      </div>

      <div
        style={{
          color: '#E4E4E7',
          fontSize: 36,
          lineHeight: 1.35,
        }}
      >
        Начните свой путь на фрилансе вместе со Школой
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

export const StudentCaseComposition = (props: StudentCaseProps) => {
  const activeScenes = getEnabledScenes(props.scenes);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: props.backgroundColor,
        backgroundImage: `radial-gradient(circle at 50% 10%, ${props.accentColor}33 0%, transparent 55%)`,
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={props.audioUrl} volume={props.audioVolume} />

      <Series>
        {activeScenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
            {scene.id === 'hero' ? <HeroScene {...props} /> : null}
            {scene.id === 'before-after' ? <BeforeAfterScene {...props} /> : null}
            {scene.id === 'quote' ? <QuoteScene {...props} /> : null}
            {scene.id === 'cta' ? <CtaScene {...props} /> : null}
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
