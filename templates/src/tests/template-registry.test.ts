import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { TemplateRegistry, templateRegistry } from '..';

describe('templateRegistry', () => {
  it('registers all three base templates automatically', () => {
    const ids = templateRegistry.getAll().map((template) => template.id);

    expect(ids).toEqual(
      expect.arrayContaining(['promo-spotlight', 'quote-card', 'news-flash']),
    );
    expect(ids).toHaveLength(3);
  });

  it('returns metadata list without component references', () => {
    const metadataList = templateRegistry.getMetadataList();

    expect(metadataList).toHaveLength(3);

    for (const meta of metadataList) {
      expect(meta.width).toBe(1080);
      expect(meta.height).toBe(1920);
      expect(meta.fps).toBe(30);
      expect(meta.durationInFrames).toBeGreaterThan(0);
      expect('component' in meta).toBe(false);
    }
  });

  it('throws when requesting unknown template via getOrThrow', () => {
    expect(() => templateRegistry.getOrThrow('unknown-template')).toThrow(
      'Template "unknown-template" was not found in registry.',
    );
  });

  it('prevents duplicate template registration', () => {
    const isolatedRegistry = new TemplateRegistry();
    const dummySchema = z.object({ title: z.string() });
    const dummyDefinition = {
      id: 'duplicate-test',
      version: '1.0.0',
      name: 'Test',
      description: 'Test template',
      category: 'Test',
      width: 1080,
      height: 1920,
      fps: 30,
      durationInFrames: 90,
      accentColor: '#000000',
      schema: dummySchema,
      objectSchema: dummySchema,
      defaultProps: { title: 'Hello' },
      component: () => null,
    };

    isolatedRegistry.register(dummyDefinition);

    expect(() => isolatedRegistry.register(dummyDefinition)).toThrow(
      'Template with id "duplicate-test" is already registered.',
    );
  });

  it('validates defaultProps for every registered template', () => {
    for (const template of templateRegistry.getAll()) {
      const result = templateRegistry.validateProps(
        template.id,
        template.defaultProps,
      );

      expect(result.success).toBe(true);
    }
  });

  it('rejects invalid promo-spotlight props with field paths', () => {
    const result = templateRegistry.validateProps('promo-spotlight', {
      badge: '',
      headline: 'Заголовок',
      subheadline: 'Описание',
      ctaText: 'Кнопка',
      accentColor: 'not-a-hex',
      audioVolume: 2,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.errors.map((error) => error.path);

      expect(paths).toContain('badge');
      expect(paths).toContain('accentColor');
      expect(paths).toContain('audioVolume');
    }
  });

  it('rejects invalid theme value in quote-card', () => {
    const result = templateRegistry.validateProps('quote-card', {
      quote: 'Тестовая цитата',
      authorName: 'Иван',
      theme: 'neon-pink',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.errors.some((error) => error.path === 'theme')).toBe(true);
    }
  });

  it('returns failure for non-existent templateId', () => {
    const result = templateRegistry.validateProps('missing-id', {});

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.errors[0]?.path).toBe('templateId');
    }
  });
});