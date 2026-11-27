import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  calculateAdaptiveFontSize,
  clampText,
  extractTemplateFields,
  FIELD_INPUT,
  parseFieldMeta,
  templateRegistry,
  withFieldMeta,
} from '..';

describe('field metadata extraction', () => {
  it('encodes and parses field metadata via withFieldMeta', () => {
    const schema = withFieldMeta(z.string(), {
      label: 'Заголовок',
      inputType: FIELD_INPUT.TEXT,
      maxLength: 50,
    });

    const parsed = parseFieldMeta(schema.description);

    expect(parsed).toEqual({
      label: 'Заголовок',
      inputType: FIELD_INPUT.TEXT,
      maxLength: 50,
    });
  });

  it('returns null for plain or malformed descriptions', () => {
    expect(parseFieldMeta(undefined)).toBeNull();
    expect(parseFieldMeta('Обычное описание')).toBeNull();
    expect(parseFieldMeta('__videoai_meta__:{invalid-json')).toBeNull();
  });

  it('extracts valid UI metadata for all fields of all registered templates', () => {
    const allowedTypes = new Set<string>(Object.values(FIELD_INPUT));

    for (const template of templateRegistry.getAll()) {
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

describe('text-fit utilities', () => {
  it('clamps text exceeding maxLength with ellipsis', () => {
    expect(clampText('Короткий текст', 50)).toBe('Короткий текст');
    expect(clampText('Очень длинный заголовок для видео', 14)).toBe('Очень длинный...');
  });

  it('scales font size proportionally between thresholdChars and maxChars', () => {
    const baseOptions = {
      baseFontSize: 80,
      minFontSize: 40,
      thresholdChars: 20,
      maxChars: 60,
    };

    expect(calculateAdaptiveFontSize({ ...baseOptions, text: 'a'.repeat(10) })).toBe(80);
    expect(calculateAdaptiveFontSize({ ...baseOptions, text: 'a'.repeat(40) })).toBe(60);
    expect(calculateAdaptiveFontSize({ ...baseOptions, text: 'a'.repeat(100) })).toBe(40);
  });
});
