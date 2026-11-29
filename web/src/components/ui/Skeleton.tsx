import { cn } from 'cn';
import type { ComponentProps } from 'react';

const Skeleton = ({ className, ...props }: ComponentProps<'div'>) => {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-xl bg-muted', className)}
      {...props}
    />
  );
};

export { Skeleton };
