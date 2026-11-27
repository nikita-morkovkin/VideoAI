import { ZodType } from 'zod';
import { FIELD_META_PREFIX } from '../constants/field-meta-prefix.constant';
import { FieldMeta } from '../types/field-meta.types';

export const withFieldMeta = <T extends ZodType>(schema: T, meta: FieldMeta): T => {
  return schema.describe(`${FIELD_META_PREFIX}${JSON.stringify(meta)}`);
};
