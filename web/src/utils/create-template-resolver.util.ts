import type { TemplateValidationIssue } from '@/types/editor.types';
import type { RegisteredTemplate } from '@videoai/templates';
import type { FieldErrors, Resolver } from 'react-hook-form';

const HAS_CYRILLIC_REGEX = /[а-яА-ЯёЁ]/;

const formatZodIssueMessage = (issue: TemplateValidationIssue): string => {
  if (HAS_CYRILLIC_REGEX.test(issue.message)) {
    return issue.message;
  }

  if (issue.code === 'too_small') {
    if (issue.type === 'string') {
      if (Number(issue.minimum) <= 1) {
        return 'Поле обязательно для заполнения';
      }

      return `Минимум ${issue.minimum} симв.`;
    }

    if (issue.type === 'number') {
      return `Значение должно быть не меньше ${issue.minimum}`;
    }

    if (issue.type === 'array') {
      return `Выберите минимум ${issue.minimum}`;
    }
  }

  if (issue.code === 'too_big') {
    if (issue.type === 'string') {
      return `Максимум ${issue.maximum} симв.`;
    }

    if (issue.type === 'number') {
      return `Значение должно быть не больше ${issue.maximum}`;
    }
  }

  if (issue.code === 'invalid_string') {
    if (issue.validation === 'url') {
      return 'Введите корректную ссылку (URL)';
    }

    if (issue.validation === 'email') {
      return 'Введите корректный email';
    }

    return 'Некорректный формат значения';
  }

  if (issue.code === 'invalid_type') {
    return 'Поле обязательно для заполнения';
  }

  return 'Проверьте корректность поля';
};

export const createTemplateResolver = (
  template: RegisteredTemplate,
): Resolver<Record<string, unknown>> => {
  return async (values) => {
    const result = template.schema.safeParse(values);

    if (result.success) {
      return {
        values: result.data,
        errors: {},
      };
    }

    const errors: FieldErrors<Record<string, unknown>> = {};

    for (const issue of result.error.issues) {
      const fieldKey = issue.path[0];

      if (typeof fieldKey === 'string' && !errors[fieldKey]) {
        errors[fieldKey] = {
          type: issue.code,
          message: formatZodIssueMessage(issue),
        };
      }
    }

    return {
      values: {},
      errors,
    };
  };
};
