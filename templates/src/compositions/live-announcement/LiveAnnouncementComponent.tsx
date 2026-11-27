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
import type { LiveAnnouncementProps } from './live-announcement.schema';

const IntroScene = ({
  badge,
  title,
  dateTime,
  accentColor,
}: Pick<LiveAnnouncementProps, 'badge' | 'title' | 'dateTime' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const titleAppear = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  const dotOpacity = interpolate(Math.sin(frame / 4), [-1, 1], [0.3, 1]);

  const titleSize = calculateAdaptiveFontSize({
    text: title,
    baseFontSize: 78,
    minFontSize: 50,
    thresholdChars: 34,
    maxChars: 100,
  });

  return (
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
          opacity: appear,
          display: 'inline-flex',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 16,
          padding: '16px 30px',
          borderRadius: 999,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 1.5,
        }}
      >
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            opacity: dotOpacity,
          }}
        />
        <span>{badge}</span>
      </div>

      <h1
        style={{
          margin: 0,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: titleSize,
          fontWeight: 900,
          lineHeight: 1.1,
          opacity: titleAppear,
          transform: `translateY(${interpolate(titleAppear, [0, 1], [48, 0])}px)`,
          ...getLineClampStyle(5),
        }}
      >
        {title}
      </h1>

      <div
        style={{
          padding: '28px 36px',
          borderRadius: 28,
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          border: `2px solid ${accentColor}88`,
          color: '#F8FAFC',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 36,
          fontWeight: 700,
          opacity: titleAppear,
        }}
      >
        {dateTime}
      </div>
    </div>
  );
};

const SpeakerScene = ({
  speakerName,
  speakerRole,
  speakerPhotoUrl,
  accentColor,
}: Pick<
  LiveAnnouncementProps,
  'speakerName' | 'speakerRole' | 'speakerPhotoUrl' | 'accentColor'
>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardProgress = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const hasPhoto = speakerPhotoUrl.trim().length > 0;

  return (
    <div
      style={{
        ...getSafeAreaStyle(),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 40,
        opacity: cardProgress,
        transform: `translateY(${interpolate(cardProgress, [0, 1], [40, 0])}px)`,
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
        Спикер эфира
      </div>

      <div
        style={{
          width: '100%',
          height: 760,
          borderRadius: 40,
          overflow: 'hidden',
          border: `4px solid ${accentColor}`,
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {hasPhoto ? (
          <Img
            src={speakerPhotoUrl}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              fontFamily: FONT_FAMILIES.DISPLAY,
              fontSize: 140,
              fontWeight: 900,
              color: accentColor,
            }}
          >
            {speakerName.trim().slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: FONT_FAMILIES.DISPLAY,
            fontSize: 54,
            fontWeight: 900,
            ...getLineClampStyle(2),
          }}
        >
          {speakerName}
        </div>
        <div
          style={{
            color: '#CBD5E1',
            fontSize: 34,
            lineHeight: 1.35,
            ...getLineClampStyle(3),
          }}
        >
          {speakerRole}
        </div>
      </div>
    </div>
  );
};

const AgendaScene = ({
  topicOne,
  topicTwo,
  topicThree,
  accentColor,
}: Pick<LiveAnnouncementProps, 'topicOne' | 'topicTwo' | 'topicThree' | 'accentColor'>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [topicOne, topicTwo, topicThree];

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
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 58,
          fontWeight: 900,
        }}
      >
        Что разберём
      </div>

      {items.map((item, index) => {
        const progress = spring({
          frame: Math.max(0, frame - index * 10),
          fps,
          config: { damping: 16, stiffness: 115 },
        });

        return (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 24,
              padding: 32,
              borderRadius: 28,
              backgroundColor: 'rgba(255, 255, 255, 0.07)',
              borderLeft: `8px solid ${accentColor}`,
              opacity: progress,
              transform: `translateX(${interpolate(progress, [0, 1], [-40, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: accentColor,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_FAMILIES.DISPLAY,
                fontSize: 30,
                fontWeight: 800,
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
                ...getLineClampStyle(3),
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
  dateTime,
  ctaText,
  accentColor,
}: Pick<LiveAnnouncementProps, 'dateTime' | 'ctaText' | 'accentColor'>) => {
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
        gap: 48,
      }}
    >
      <div
        style={{
          color: '#CBD5E1',
          fontSize: 36,
          fontWeight: 600,
        }}
      >
        Встречаемся в эфире
      </div>

      <div
        style={{
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 64,
          fontWeight: 900,
          lineHeight: 1.15,
        }}
      >
        {dateTime}
      </div>

      <div
        style={{
          padding: '32px 56px',
          borderRadius: 28,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          fontFamily: FONT_FAMILIES.DISPLAY,
          fontSize: 38,
          fontWeight: 800,
          transform: `scale(${interpolate(scale, [0, 1], [0.85, 1])})`,
          boxShadow: `0 24px 64px ${accentColor}77`,
        }}
      >
        {ctaText}
      </div>
    </div>
  );
};

export const LiveAnnouncementComposition = (props: LiveAnnouncementProps) => {
  const activeScenes = getEnabledScenes(props.scenes);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: props.backgroundColor,
        backgroundImage: `radial-gradient(circle at 80% 15%, ${props.accentColor}44 0%, transparent 55%)`,
        fontFamily: FONT_FAMILIES.BODY,
      }}
    >
      <BackgroundAudio src={props.audioUrl} volume={props.audioVolume} />

      <Series>
        {activeScenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
            {scene.id === 'intro' ? <IntroScene {...props} /> : null}
            {scene.id === 'speaker' ? <SpeakerScene {...props} /> : null}
            {scene.id === 'agenda' ? <AgendaScene {...props} /> : null}
            {scene.id === 'cta' ? <CtaScene {...props} /> : null}
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
