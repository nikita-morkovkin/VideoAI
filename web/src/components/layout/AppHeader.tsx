'use client';

import { Button, buttonVariants } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth.hook';
import { Film, Layers, ListVideo, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const AppHeader = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isTemplatesActive = pathname === '/' || pathname.startsWith('/editor');
  const isRendersActive = pathname.startsWith('/renders');
  const templatesVariant = isTemplatesActive ? 'secondary' : 'ghost';
  const rendersVariant = isRendersActive ? 'secondary' : 'ghost';
  const displayName = user?.name ?? user?.email ?? '';

  const templatesLinkClassName = buttonVariants({
    variant: templatesVariant,
    size: 'sm',
  });

  const rendersLinkClassName = buttonVariants({
    variant: rendersVariant,
    size: 'sm',
  });

  const handleLogout = (): void => {
    logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 text-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card">
              <Film className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">VideoAI</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link href="/" className={templatesLinkClassName}>
              <Layers className="mr-1.5 h-4 w-4" />
              Шаблоны
            </Link>
            <Link href="/renders" className={rendersLinkClassName}>
              <ListVideo className="mr-1.5 h-4 w-4" />
              Очередь рендеров
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline-block">
            {displayName}
          </span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            Выйти
          </Button>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
