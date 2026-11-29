'use client';

import AuthScreen from '@/components/auth/AuthScreen';
import EditorWorkspace from '@/components/editor/EditorWorkspace';
import AppHeader from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth.hook';
import { templateRegistry } from '@videoai/templates';
import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

const EditorPage = () => {
  const params = useParams<{ templateId: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const templateId = typeof params.templateId === 'string' ? params.templateId : '';
  const template = templateRegistry.getById(templateId);

  const handleBackToCatalog = (): void => {
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <Skeleton className="h-12 w-80" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Skeleton className="h-130 lg:col-span-7" />
            <Skeleton className="h-130 lg:col-span-5" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />

      {template ? (
        <EditorWorkspace template={template} />
      ) : (
        <div className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
          <Card className="w-full border-border bg-card">
            <CardHeader>
              <CardTitle>Шаблон не найден</CardTitle>
              <CardDescription>
                Шаблон с идентификатором «{templateId}» отсутствует в реестре.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button type="button" className="w-full" onClick={handleBackToCatalog}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Вернуться в каталог
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default EditorPage;
