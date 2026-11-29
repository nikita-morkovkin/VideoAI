'use client';

import AuthScreen from '@/components/auth/AuthScreen';
import AppHeader from '@/components/layout/AppHeader';
import RendersDashboard from '@/components/renders/RendersDashboard';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth.hook';

const RendersPage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="mx-auto max-w-5xl space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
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
      <RendersDashboard />
    </div>
  );
};

export default RendersPage;
