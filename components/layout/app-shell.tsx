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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <WorkspaceNavBar />
      <main
        className={cn(
          'flex-1',
          inWorkspace && 'pb-20 md:pb-8'
        )}
      >
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}
