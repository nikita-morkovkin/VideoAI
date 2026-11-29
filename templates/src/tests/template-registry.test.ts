import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { TemplateRegistry, templateRegistry } from '..';

describe('templateRegistry', () => {
  it('registers all three school templates automatically', () => {
    const ids = templateRegistry.getAll().map((template) => template.id);

    expect(ids).toEqual(
      expect.arrayContaining([
        'live-announcement',
        'course-promo',
        'student-case',
        'special-offer',
      ]),
    );
    expect(ids).toHaveLength(4);
  });

  it('returns metadata list without component references', () => {
    const metadataList = templateRegistry.getMetadataList();

    expect(metadataList).toHaveLength(4);

    for (const meta of metadataList) {
      expect(meta.width).toBe(1080);
      expect(meta.height).toBe(1920);
      expect(meta.fps).toBe(30);
      expect(meta.durationInFrames).toBe(450);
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
      const result = templateRegistry.validateProps(template.id, template.defaultProps);

      expect(result.success).toBe(true);
    }
  });

  it('recalculates duration when a scene is disabled', () => {
    const template = templateRegistry.getOrThrow('live-announcement');
    const scenes = template.defaultProps.scenes as Array<{
      id: string;
      label: string;
      enabled: boolean;
      durationInFrames: number;
    }>;

    const updatedProps = {
      ...template.defaultProps,
      scenes: scenes.map((scene, index) => (index === 1 ? { ...scene, enabled: false } : scene)),
    };

    const resolvedDuration = templateRegistry.resolveDurationInFrames(
      'live-announcement',
      updatedProps,
    );

    expect(resolvedDuration).toBe(330);
  });

  it('rejects props when all scenes are disabled', () => {
    const template = templateRegistry.getOrThrow('course-promo');
    const scenes = template.defaultProps.scenes as Array<{
      id: string;
      label: string;
      enabled: boolean;
      durationInFrames: number;
    }>;

    const result = templateRegistry.validateProps('course-promo', {
      ...template.defaultProps,
      scenes: scenes.map((scene) => ({ ...scene, enabled: false })),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.errors.some((error) => error.path === 'scenes')).toBe(true);
    }
  });

  it('rejects invalid color and audioVolume values', () => {
    const template = templateRegistry.getOrThrow('student-case');
    const result = templateRegistry.validateProps('student-case', {
      ...template.defaultProps,
      accentColor: 'not-a-hex',
      audioVolume: 2,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.errors.map((error) => error.path);

      expect(paths).toContain('accentColor');
      expect(paths).toContain('audioVolume');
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
