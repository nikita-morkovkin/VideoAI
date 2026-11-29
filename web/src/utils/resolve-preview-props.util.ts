import type { RegisteredTemplate } from '@videoai/templates';

export const resolveSafePreviewProps = (
  template: RegisteredTemplate,
  rawValues: Record<string, unknown>,
): Record<string, unknown> => {
  const merged: Record<string, unknown> = {
    ...template.defaultProps,
    ...rawValues,
  };

  const firstAttempt = template.schema.safeParse(merged);

  if (firstAttempt.success) {
    return firstAttempt.data;
  }

  const sanitized: Record<string, unknown> = { ...merged };

  for (const issue of firstAttempt.error.issues) {
    const fieldKey = issue.path[0];

    if (typeof fieldKey === 'string' && fieldKey in template.defaultProps) {
      sanitized[fieldKey] = template.defaultProps[fieldKey];
    }
  }

  const secondAttempt = template.schema.safeParse(sanitized);

  if (secondAttempt.success) {
    return secondAttempt.data;
  }

  return template.defaultProps;
};
