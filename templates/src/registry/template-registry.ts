import { createElement, type ComponentType } from 'react';
import type {
  RegisteredTemplate,
  TemplateDefinition,
  TemplateMetadata,
  TemplateValidationResult,
} from '../types/template.types';

export class TemplateRegistry {
  private readonly templates = new Map<string, RegisteredTemplate>();

  public register<TProps extends Record<string, unknown>>(
    definition: TemplateDefinition<TProps>,
  ): this {
    if (this.templates.has(definition.id)) {
      throw new Error(`Template with id "${definition.id}" is already registered.`);
    }

    const SafeComponent: ComponentType<Record<string, unknown>> = (rawProps) => {
      const parsedProps = definition.schema.parse(rawProps);

      return createElement(definition.component, parsedProps);
    };

    const calculateDurationInFrames = (rawProps: Record<string, unknown>): number => {
      if (!definition.calculateDurationInFrames) {
        return definition.durationInFrames;
      }

      const parsed = definition.schema.safeParse(rawProps);

      if (!parsed.success) {
        return definition.durationInFrames;
      }

      const computed = definition.calculateDurationInFrames(parsed.data);

      return computed > 0 ? computed : definition.durationInFrames;
    };

    this.templates.set(definition.id, {
      id: definition.id,
      version: definition.version,
      name: definition.name,
      description: definition.description,
      category: definition.category,
      width: definition.width,
      height: definition.height,
      fps: definition.fps,
      durationInFrames: definition.durationInFrames,
      accentColor: definition.accentColor,
      schema: definition.schema,
      objectSchema: definition.objectSchema,
      defaultProps: definition.defaultProps,
      component: SafeComponent,
      calculateDurationInFrames,
    });

    return this;
  }

  public getById(id: string): RegisteredTemplate | undefined {
    return this.templates.get(id);
  }

  public getOrThrow(id: string): RegisteredTemplate {
    const template = this.templates.get(id);

    if (!template) {
      throw new Error(`Template "${id}" was not found in registry.`);
    }

    return template;
  }

  public has(id: string): boolean {
    return this.templates.has(id);
  }

  public getAll(): RegisteredTemplate[] {
    return Array.from(this.templates.values());
  }

  public getMetadataList(): TemplateMetadata[] {
    return this.getAll().map(
      ({
        id,
        version,
        name,
        description,
        category,
        width,
        height,
        fps,
        durationInFrames,
        accentColor,
      }) => ({
        id,
        version,
        name,
        description,
        category,
        width,
        height,
        fps,
        durationInFrames,
        accentColor,
      }),
    );
  }

  public resolveDurationInFrames(templateId: string, rawProps: Record<string, unknown>): number {
    const template = this.getOrThrow(templateId);

    return template.calculateDurationInFrames(rawProps);
  }

  public validateProps(templateId: string, rawProps: unknown): TemplateValidationResult {
    const template = this.templates.get(templateId);

    if (!template) {
      return {
        success: false,
        errors: [
          {
            path: 'templateId',
            message: `Template "${templateId}" does not exist.`,
          },
        ],
      };
    }

    const result = template.schema.safeParse(rawProps);

    if (!result.success) {
      return {
        success: false,
        errors: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      };
    }

    return {
      success: true,
      data: result.data,
    };
  }
}

export const templateRegistry = new TemplateRegistry();
