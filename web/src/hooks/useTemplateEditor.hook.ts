'use client';

import { apiClient } from '@/api/api-client';
import type { FieldGroup } from '@/types/editor.types';
import { getApiErrorMessage } from '@/utils/api-error.util';
import { createTemplateResolver } from '@/utils/create-template-resolver.util';
import { groupTemplateFields } from '@/utils/group-template-fields.util';
import { resolveSafePreviewProps } from '@/utils/resolve-preview-props.util';
import {
  extractTemplateFields,
  FIELD_INPUT_TYPE,
  type RegisteredTemplate,
} from '@videoai/templates';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type SyntheticEvent } from 'react';
import { useForm, useWatch, type Control, type FieldErrors } from 'react-hook-form';
import { toast } from 'sonner';

type UseTemplateEditorProps = {
  template: RegisteredTemplate;
};

type ReturnProps = {
  control: Control<Record<string, unknown>>;
  errors: FieldErrors<Record<string, unknown>>;
  fieldGroups: FieldGroup[];
  previewValues: Record<string, unknown>;
  durationInFrames: number;
  isSubmitting: boolean;
  submitError: string | null;
  handleResetDefaults: () => void;
  handleClearTextFields: () => void;
  handleRenderSubmit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>;
};

export const useTemplateEditor = ({ template }: UseTemplateEditorProps): ReturnProps => {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const resolver = useMemo(() => createTemplateResolver(template), [template]);

  const form = useForm<Record<string, unknown>>({
    resolver,
    defaultValues: template.defaultProps,
    mode: 'onChange',
  });

  const watchedValues = useWatch({
    control: form.control,
  });

  const previewValues = useMemo<Record<string, unknown>>(
    () => resolveSafePreviewProps(template, watchedValues),
    [template, watchedValues],
  );

  const fieldGroups = useMemo<FieldGroup[]>(() => {
    const extracted = extractTemplateFields(template.objectSchema);

    return groupTemplateFields(extracted);
  }, [template.objectSchema]);

  const durationInFrames = useMemo<number>(
    () => template.calculateDurationInFrames(previewValues),
    [template, previewValues],
  );

  const handleResetDefaults = (): void => {
    form.reset(template.defaultProps);
    setSubmitError(null);
    toast.info('Параметры сброшены к значениям по умолчанию');
  };

  const handleClearTextFields = (): void => {
    for (const group of fieldGroups) {
      for (const field of group.fields) {
        const isTextField =
          field.meta.inputType === FIELD_INPUT_TYPE.TEXT ||
          field.meta.inputType === FIELD_INPUT_TYPE.TEXTAREA;

        if (isTextField) {
          form.setValue(field.name, '', {
            shouldDirty: true,
            shouldValidate: true,
          });
        }
      }
    }

    setSubmitError(null);
    toast.info('Текстовые поля очищены');
  };

  const onValidSubmit = async (values: Record<string, unknown>): Promise<void> => {
    setSubmitError(null);

    try {
      await apiClient.renders.create({
        templateId: template.id,
        inputProps: values,
      });

      toast.success('Ролик отправлен в очередь рендеринга');
      router.push('/renders');
    } catch (err) {
      const message = getApiErrorMessage(err, 'Не удалось поставить ролик в очередь.');

      setSubmitError(message);
      toast.error(message);
    }
  };

  const handleRenderSubmit = form.handleSubmit(onValidSubmit);

  return {
    control: form.control,
    errors: form.formState.errors,
    fieldGroups,
    previewValues,
    durationInFrames,
    isSubmitting: form.formState.isSubmitting,
    submitError,
    handleResetDefaults,
    handleClearTextFields,
    handleRenderSubmit,
  };
};
