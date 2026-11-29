import type { FieldGroup } from '@/types/editor.types';
import type { ExtractedFieldSchema } from '@videoai/templates';

const DEFAULT_GROUP_NAME = 'Основные параметры';

export const groupTemplateFields = (fields: ExtractedFieldSchema[]): FieldGroup[] => {
  const groupMap = new Map<string, ExtractedFieldSchema[]>();

  for (const field of fields) {
    const groupName = field.meta.group?.trim() || DEFAULT_GROUP_NAME;
    const existing = groupMap.get(groupName);

    if (existing) {
      existing.push(field);
    } else {
      groupMap.set(groupName, [field]);
    }
  }

  return Array.from(groupMap.entries()).map(([name, groupFields]) => ({
    name,
    fields: groupFields,
  }));
};
