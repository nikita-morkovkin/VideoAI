'use client';

import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTemplateEditor } from '@/hooks/useTemplateEditor.hook';
import type { RegisteredTemplate } from '@videoai/templates';
import { ArrowLeft, Eraser, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import DynamicField from './fields/DynamicField';
import VideoPreviewPlayer from './VideoPreviewPlayer';

type EditorWorkspaceProps = {
  template: RegisteredTemplate;
};

const EditorWorkspace = ({ template }: EditorWorkspaceProps) => {
  const router = useRouter();
  const {
    control,
    fieldGroups,
    previewValues,
    durationInFrames,
    isSubmitting,
    submitError,
    handleResetDefaults,
    handleClearTextFields,
    handleRenderSubmit,
  } = useTemplateEditor({ template });

  const submitLabel = isSubmitting ? 'Отправка в очередь...' : 'Отправить на рендер';

  const handleBackToCatalog = (): void => {
    router.push('/');
  };

  return (
    <form
      onSubmit={handleRenderSubmit}
      className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6"
      noValidate
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleBackToCatalog}
            aria-label="Вернуться к каталогу"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                {template.name}
              </h1>
              <Badge variant="secondary" className="font-normal">
                {template.category}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{template.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleClearTextFields}>
            <Eraser className="mr-1.5 h-4 w-4" />
            Очистить тексты
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={handleResetDefaults}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Сбросить
          </Button>

          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-1.5 h-4 w-4" />
            )}
            {submitLabel}
          </Button>
        </div>
      </div>

      {submitError && (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {fieldGroups.map((group) => (
            <Card key={group.name} className="border-border bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-medium">{group.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {group.fields.map((fieldSchema) => (
                  <DynamicField
                    key={fieldSchema.name}
                    fieldSchema={fieldSchema}
                    control={control}
                    fps={template.fps}
                    defaultValue={template.defaultProps[fieldSchema.name]}
                  />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-20">
            <VideoPreviewPlayer
              template={template}
              inputProps={previewValues}
              durationInFrames={durationInFrames}
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default EditorWorkspace;
