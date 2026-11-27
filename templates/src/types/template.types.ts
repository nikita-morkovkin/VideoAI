import type { ComponentType } from 'react';
import type { AnyZodObject, ZodType, ZodTypeDef } from 'zod';

export interface TemplateMetadata {
  id: string;
  version: string;
  name: string;
  description: string;
  category: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  accentColor: string;
}

export interface TemplateDefinition<
  TProps extends Record<string, unknown> = Record<string, unknown>,
> extends TemplateMetadata {
  schema: ZodType<TProps, ZodTypeDef, unknown>;
  objectSchema: AnyZodObject;
  defaultProps: TProps;
  component: ComponentType<TProps>;
  calculateDurationInFrames?: (props: TProps) => number;
}

export interface RegisteredTemplate extends TemplateMetadata {
  schema: ZodType<Record<string, unknown>, ZodTypeDef, unknown>;
  objectSchema: AnyZodObject;
  defaultProps: Record<string, unknown>;
  component: ComponentType<Record<string, unknown>>;
  calculateDurationInFrames: (props: Record<string, unknown>) => number;
}

export interface TemplateValidationSuccess<TProps = Record<string, unknown>> {
  success: true;
  data: TProps;
}

export interface TemplateValidationFailure {
  success: false;
  errors: Array<{
    path: string;
    message: string;
  }>;
}

export type TemplateValidationResult<TProps = Record<string, unknown>> =
  TemplateValidationSuccess<TProps> | TemplateValidationFailure;
