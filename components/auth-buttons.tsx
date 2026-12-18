'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { UserNav } from '@/components/user-nav';
import { cn } from '@/lib/utils';

interface AuthButtonsProps {
  onNavigate?: () => void;
  fullWidth?: boolean;
}

export function AuthButtons({ onNavigate, fullWidth = false }: AuthButtonsProps) {
  const { isAuthenticated, user } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reserve space silently until client auth state resolves (no shimmer pills on first paint)
  if (!mounted) {
    return (
      <div
        className={cn(fullWidth ? 'h-10 w-full' : 'h-9 w-[164px]')}
        aria-hidden="true"
      />
    );
  }

  if (isAuthenticated && user) {
    return <UserNav />;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-4',
        fullWidth && 'w-full flex-col gap-2.5'
      )}
    >
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(
          'text-[14px] font-medium text-foreground underline-offset-4 hover:underline',
          fullWidth && 'py-1.5 text-center'
        )}
      >
        Sign in
      </Link>
      <Button
        asChild
        size="sm"
        className={cn(
          'h-9 rounded-full px-4 text-[14px] font-semibold',
          fullWidth && 'h-10 w-full'
        )}
        onClick={onNavigate}
      >
        <Link href="/register">Get started</Link>
      </Button>
    </div>
  );
}
