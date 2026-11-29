'use client';

import { FIELD_INPUT_TYPE, type ExtractedFieldSchema } from '@videoai/templates';
import type { Control } from 'react-hook-form';
import MediaUploadField from './MediaUploadField';
import ScalarField from './ScalarField';
import ScenesField from './ScenesField';

type DynamicFieldProps = {
  fieldSchema: ExtractedFieldSchema;
  control: Control<Record<string, unknown>>;
  fps: number;
  defaultValue?: unknown;
};

const DynamicField = ({ fieldSchema, control, fps, defaultValue }: DynamicFieldProps) => {
  const { inputType } = fieldSchema.meta;

  const defaultPlaceholder =
    typeof defaultValue === 'string' && defaultValue.trim().length > 0 ? defaultValue : undefined;

  if (inputType === FIELD_INPUT_TYPE.SCENES) {
    return <ScenesField fieldSchema={fieldSchema} control={control} fps={fps} />;
  }

  if (inputType === FIELD_INPUT_TYPE.IMAGE || inputType === FIELD_INPUT_TYPE.AUDIO) {
    return <MediaUploadField fieldSchema={fieldSchema} control={control} />;
  }

  return (
    <ScalarField
      fieldSchema={fieldSchema}
      control={control}
      defaultPlaceholder={defaultPlaceholder}
    />
  );
};

export default DynamicField;
