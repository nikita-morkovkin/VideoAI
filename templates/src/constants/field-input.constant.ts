export const FIELD_INPUT_TYPE = {
  TEXT: 'text',
  TEXTAREA: 'textarea',
  NUMBER: 'number',
  COLOR: 'color',
  SELECT: 'select',
  BOOLEAN: 'boolean',
  IMAGE: 'image',
  AUDIO: 'audio',
  SCENES: 'scenes',
} as const;

export type FieldInputType = (typeof FIELD_INPUT_TYPE)[keyof typeof FIELD_INPUT_TYPE];
