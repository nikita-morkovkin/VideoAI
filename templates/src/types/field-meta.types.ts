import { FieldInputType } from '../constants/field-input.constant';

export type ImageAspectHint = 'portrait' | 'landscape' | 'square';

export interface FieldSelectOption {
  label: string;
  value: string;
}

export interface FieldMeta {
  label: string;
  inputType: FieldInputType;
  description?: string;
  placeholder?: string;
  group?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  options?: readonly FieldSelectOption[];
  expectedAspectRatio?: ImageAspectHint;
  minActiveScenes?: number;
  required?: boolean;
}

export interface ExtractedFieldSchema {
  name: string;
  meta: FieldMeta;
  isOptional: boolean;
}
