import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  FIELD_INPUT_TYPE,
  extractTemplateFields,
  parseFieldMeta,
  templateRegistry,
  withFieldMeta,
} from '..';

describe('field metadata extraction', () => {
  it('encodes and parses field metadata via withFieldMeta', () => {
    const schema = withFieldMeta(z.string(), {
      label: 'Заголовок',
      inputType: FIELD_INPUT_TYPE.TEXT,
      maxLength: 50,
    });

    const parsed = parseFieldMeta(schema.description);

    expect(parsed).toEqual({
      label: 'Заголовок',
      inputType: FIELD_INPUT_TYPE.TEXT,
      maxLength: 50,
    });
  });

  it('returns null for plain or malformed descriptions', () => {
    expect(parseFieldMeta(undefined)).toBeNull();
    expect(parseFieldMeta('Обычное описание')).toBeNull();
    expect(parseFieldMeta('__videoai_meta__:{invalid-json')).toBeNull();
  });

  it('extracts valid UI metadata for all fields of all registered templates', () => {
    const allowedTypes = new Set<string>(Object.values(FIELD_INPUT_TYPE));
    const templates = templateRegistry.getAll();

    expect(templates.length).toBeGreaterThan(0);

    for (const template of templates) {
      const fields = extractTemplateFields(template.objectSchema);

      expect(fields.length).toBeGreaterThan(0);

      for (const field of fields) {
        expect(field.name.length).toBeGreaterThan(0);
        expect(field.meta.label.length).toBeGreaterThan(0);
        expect(allowedTypes.has(field.meta.inputType)).toBe(true);
      }
    }
  });
});
