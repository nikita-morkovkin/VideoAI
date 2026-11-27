import { FIELD_INPUT } from '../constants/field-input.constant';

export type FieldInputType = (typeof FIELD_INPUT)[keyof typeof FIELD_INPUT];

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
  required?: boolean;
}

export interface ExtractedFieldSchema {
  name: string;
  meta: FieldMeta;
  isOptional: boolean;
}
