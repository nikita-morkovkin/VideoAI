import { AnyZodObject, ZodTypeAny } from 'zod';
import { FIELD_INPUT_TYPE } from '../constants/field-input.constant';
import { ExtractedFieldSchema, FieldMeta } from '../types/field-meta.types';
import { parseFieldMeta } from './parse-field-meta.util';

export const extractTemplateFields = (objectSchema: AnyZodObject): ExtractedFieldSchema[] => {
  const shape = objectSchema.shape as Record<string, ZodTypeAny>;

  return Object.entries(shape).map(([name, fieldSchema]) => {
    const parsedMeta = parseFieldMeta(fieldSchema.description);
    const isOptional = fieldSchema.isOptional();

    const meta: FieldMeta = parsedMeta ?? {
      label: name,
      inputType: FIELD_INPUT_TYPE.TEXT,
      required: !isOptional,
    };

    return {
      name,
      meta: {
        ...meta,
        required: meta.required ?? !isOptional,
      },
      isOptional,
    };
  });
};
