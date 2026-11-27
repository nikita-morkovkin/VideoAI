import { Composition } from 'remotion';
import './fonts/load-fonts.css';
import './register-templates';
import { templateRegistry } from './registry/template-registry';

export const RemotionRoot = () => {
  const templates = templateRegistry.getAll();

  return (
    <>
      {templates.map((template) => (
        <Composition
          key={template.id}
          id={template.id}
          component={template.component}
          durationInFrames={template.durationInFrames}
          fps={template.fps}
          width={template.width}
          height={template.height}
          defaultProps={template.defaultProps}
          calculateMetadata={({ props }) => ({
            durationInFrames: template.calculateDurationInFrames(props),
          })}
        />
      ))}
    </>
  );
};
