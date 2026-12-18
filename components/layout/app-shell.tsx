'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { WorkspaceNavBar } from '@/components/layout/workspace-nav';
import { isWorkspaceRoute } from '@/components/layout/navigation-config';
import { ErrorBoundary } from '@/components/error-boundary';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inWorkspace = isWorkspaceRoute(pathname);
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] flex-col bg-background text-foreground',
        inWorkspace && 'pb-[4.5rem] md:pb-0'
      )}
    >
      <Navbar />
      <WorkspaceNavBar />
      <main className="flex-1">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}
