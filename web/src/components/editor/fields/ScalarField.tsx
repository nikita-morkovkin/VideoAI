'use client';

import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { FIELD_INPUT_TYPE, type ExtractedFieldSchema } from '@videoai/templates';
import { X } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useController, type Control } from 'react-hook-form';

type ScalarFieldProps = {
  fieldSchema: ExtractedFieldSchema;
  control: Control<Record<string, unknown>>;
  defaultPlaceholder?: string;
};

const ScalarField = ({ fieldSchema, control, defaultPlaceholder }: ScalarFieldProps) => {
  const { field, fieldState } = useController({
    name: fieldSchema.name,
    control,
  });

  const { meta, name } = fieldSchema;
  const stringValue = typeof field.value === 'string' ? field.value : '';
  const numberValue = typeof field.value === 'number' ? field.value : '';
  const booleanValue = Boolean(field.value);
  const hasTextValue = stringValue.length > 0;
  const effectivePlaceholder = meta.placeholder ?? defaultPlaceholder;
  const selectPlaceholder = meta.placeholder ?? 'Выберите значение';
  const colorPickerValue = stringValue || '#ffffff';
  const selectOptions = meta.options ?? [];
  const clearAriaLabel = `Очистить поле ${meta.label}`;
  const errorMessage = fieldState.error?.message;

  const handleStringChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    field.onChange(event.target.value);
  };

  const handleClearText = (): void => {
    field.onChange('');
  };

  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const raw = event.target.value;

    if (raw === '') {
      field.onChange(undefined);

      return;
    }

    field.onChange(Number(raw));
  };

  const handleSelectChange = (nextValue: string | null): void => {
    if (nextValue !== null) {
      field.onChange(nextValue);
    }
  };

  const handleSwitchChange = (checked: boolean): void => {
    field.onChange(checked);
  };

  if (meta.inputType === FIELD_INPUT_TYPE.BOOLEAN) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background/50 p-3">
        <div className="space-y-0.5">
          <Label htmlFor={name}>{meta.label}</Label>
          {meta.description && <p className="text-xs text-muted-foreground">{meta.description}</p>}
        </div>
        <Switch id={name} checked={booleanValue} onCheckedChange={handleSwitchChange} />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{meta.label}</Label>

      {meta.description && <p className="text-xs text-muted-foreground">{meta.description}</p>}

      {meta.inputType === FIELD_INPUT_TYPE.TEXTAREA && (
        <div className="relative">
          <Textarea
            id={name}
            value={stringValue}
            onChange={handleStringChange}
            placeholder={effectivePlaceholder}
            maxLength={meta.maxLength}
            rows={3}
            className="pr-9"
          />
          {hasTextValue && (
            <button
              type="button"
              onClick={handleClearText}
              aria-label={clearAriaLabel}
              className="absolute right-2.5 top-2.5 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {meta.inputType === FIELD_INPUT_TYPE.TEXT && (
        <div className="relative">
          <Input
            id={name}
            type="text"
            value={stringValue}
            onChange={handleStringChange}
            placeholder={effectivePlaceholder}
            maxLength={meta.maxLength}
            className="pr-9"
          />
          {hasTextValue && (
            <button
              type="button"
              onClick={handleClearText}
              aria-label={clearAriaLabel}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {meta.inputType === FIELD_INPUT_TYPE.NUMBER && (
        <Input
          id={name}
          type="number"
          value={numberValue}
          onChange={handleNumberChange}
          min={meta.min}
          max={meta.max}
          step={meta.step}
          placeholder={meta.placeholder}
        />
      )}

      {meta.inputType === FIELD_INPUT_TYPE.COLOR && (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={colorPickerValue}
            onChange={handleStringChange}
            className="h-9 w-11 cursor-pointer rounded-md border border-border bg-background p-1"
          />
          <Input
            id={name}
            type="text"
            value={stringValue}
            onChange={handleStringChange}
            placeholder="#FFFFFF"
            className="font-mono text-xs"
          />
        </div>
      )}

      {meta.inputType === FIELD_INPUT_TYPE.SELECT && (
        <Select value={stringValue} onValueChange={handleSelectChange}>
          <SelectTrigger id={name} className="w-full">
            <SelectValue placeholder={selectPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {errorMessage && <p className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
};

export default ScalarField;
