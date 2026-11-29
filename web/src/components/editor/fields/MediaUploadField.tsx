'use client';

import { apiClient } from '@/api/api-client';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { getApiErrorMessage } from '@/utils/api-error.util';
import { checkImageAspectWarning } from '@/utils/check-image-aspect.util';
import { ALLOWED_AUDIO_MIME_TYPES, ALLOWED_IMAGE_MIME_TYPES } from '@videoai/shared';
import { FIELD_INPUT_TYPE, type ExtractedFieldSchema } from '@videoai/templates';
import { AlertTriangle, Loader2, Music, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useController, type Control } from 'react-hook-form';

type MediaUploadFieldProps = {
  fieldSchema: ExtractedFieldSchema;
  control: Control<Record<string, unknown>>;
};

const MediaUploadField = ({ fieldSchema, control }: MediaUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [aspectWarning, setAspectWarning] = useState<string | null>(null);

  const { field, fieldState } = useController({
    name: fieldSchema.name,
    control,
  });

  const isImage = fieldSchema.meta.inputType === FIELD_INPUT_TYPE.IMAGE;
  const currentUrl = typeof field.value === 'string' ? field.value : '';
  const acceptMime = isImage
    ? ALLOWED_IMAGE_MIME_TYPES.join(',')
    : ALLOWED_AUDIO_MIME_TYPES.join(',');
  const uploadButtonLabel = isUploading
    ? 'Загрузка...'
    : isImage
      ? 'Загрузить фото'
      : 'Загрузить аудио';
  const validationError = fieldState.error?.message;

  const handleOpenFileDialog = (): void => {
    inputRef.current?.click();
  };

  const handleClear = (): void => {
    field.onChange('');
    setUploadError(null);
    setAspectWarning(null);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>): void => {
    field.onChange(event.target.value);
    setAspectWarning(null);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setAspectWarning(null);

    try {
      const asset = await apiClient.media.upload(selectedFile);

      field.onChange(asset.url);

      if (isImage) {
        const warning = checkImageAspectWarning(
          asset.width,
          asset.height,
          fieldSchema.meta.expectedAspectRatio,
        );

        setAspectWarning(warning);
      }
    } catch (err) {
      setUploadError(getApiErrorMessage(err, 'Не удалось загрузить файл.'));
    } finally {
      setIsUploading(false);

      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={fieldSchema.name}>{fieldSchema.meta.label}</Label>
        {currentUrl && (
          <Button type="button" variant="destructive" size="sm" onClick={handleClear}>
            <Trash2 className="mr-1 h-3.5 w-3.5" />
            Очистить
          </Button>
        )}
      </div>

      {fieldSchema.meta.description && (
        <p className="text-xs text-muted-foreground">{fieldSchema.meta.description}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={acceptMime}
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isUploading}
          onClick={handleOpenFileDialog}
        >
          {isUploading ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-1.5 h-4 w-4" />
          )}
          {uploadButtonLabel}
        </Button>

        <Input
          id={fieldSchema.name}
          type="url"
          value={currentUrl}
          onChange={handleUrlChange}
          placeholder={fieldSchema.meta.placeholder ?? 'Или вставьте ссылку на файл'}
          className="h-9 text-xs"
        />
      </div>

      {isImage && currentUrl && (
        <div className="flex justify-center overflow-hidden rounded-lg border border-border bg-black/40 p-3">
          <img
            src={currentUrl}
            alt={fieldSchema.meta.label}
            className="max-h-48 w-auto rounded object-contain"
          />
        </div>
      )}

      {!isImage && currentUrl && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 p-2.5">
          <Music className="h-4 w-4 shrink-0 text-muted-foreground" />
          <audio src={currentUrl} controls className="h-8 w-full" />
        </div>
      )}

      {aspectWarning && (
        <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-200">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs">{aspectWarning}</AlertDescription>
        </Alert>
      )}

      {uploadError && (
        <Alert variant="destructive">
          <AlertDescription className="text-xs">{uploadError}</AlertDescription>
        </Alert>
      )}

      {validationError && <p className="text-xs text-destructive">{validationError}</p>}
    </div>
  );
};

export default MediaUploadField;
