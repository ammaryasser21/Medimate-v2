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

  if (!mounted) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-9 w-16 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-20 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <UserNav />;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2',
        fullWidth && 'w-full flex-col sm:flex-row'
      )}
    >
      <Button
        asChild
        variant="ghost"
        size="sm"
        className={cn('rounded-full px-4 font-medium', fullWidth && 'w-full')}
        onClick={onNavigate}
      >
        <Link href="/login">Sign In</Link>
      </Button>
      <Button
        asChild
        size="sm"
        className={cn('rounded-full px-4 font-medium shadow-sm', fullWidth && 'w-full')}
        onClick={onNavigate}
      >
        <Link href="/register">Get Started</Link>
      </Button>
    </div>
  );
}
