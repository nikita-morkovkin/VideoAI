import type { ExtractedFieldSchema, RegisteredTemplate } from '@videoai/templates';

export interface FieldGroup {
  name: string;
  fields: ExtractedFieldSchema[];
}

export type TemplateValidationIssue = Extract<
  ReturnType<RegisteredTemplate['schema']['safeParse']>,
  { success: false }
>['error']['issues'][number];
