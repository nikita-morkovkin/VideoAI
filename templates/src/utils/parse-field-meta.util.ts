import { FIELD_META_PREFIX } from '../constants/field-meta-prefix.constant';
import { FieldMeta } from '../types/field-meta.types';

export const parseFieldMeta = (description?: string): FieldMeta | null => {
  if (!description || !description.startsWith(FIELD_META_PREFIX)) {
    return null;
  }

  const rawJson = description.slice(FIELD_META_PREFIX.length);

  try {
    const parsed = JSON.parse(rawJson);

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'label' in parsed &&
      'inputType' in parsed
    ) {
      return parsed as FieldMeta;
    }

    return null;
  } catch {
    return null;
  }
};
