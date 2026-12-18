'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  CLINICAL_ROUTES,
  isWorkspaceRoute,
} from '@/components/layout/navigation-config';

export function WorkspaceNavBar() {
  const pathname = usePathname();
  if (!isWorkspaceRoute(pathname)) return null;

  return (
    <>
      {/* Tablet & Desktop Calm Clinical Tool Strip */}
      <div className="no-print hidden border-b border-border/70 bg-card/85 backdrop-blur-md md:block">
        <div className="container flex h-12 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto scrollbar-none">
            {CLINICAL_ROUTES.map((route) => {
              const Icon = route.icon;
              const active = pathname === route.href;
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-all xl:px-3 xl:text-sm',
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <Icon size={15} className="shrink-0" />
                  <span className="xl:hidden">{route.shortLabel}</span>
                  <span className="hidden xl:inline">{route.label}</span>
                </Link>
              );
            })}
          </div>
          <span className="hidden whitespace-nowrap text-xs text-muted-foreground 2xl:inline">
            Patient Clinical Workspace
          </span>
        </div>
      </div>

      {/* Mobile Ergonomic Bottom Navigation Bar */}
      <nav
        aria-label="Clinical tools quick navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-lg md:hidden"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {CLINICAL_ROUTES.map((route) => {
            const Icon = route.icon;
            const active = pathname === route.href;
            return (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  'flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[9.5px] font-medium leading-tight transition-colors',
                  active
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon size={17} className="shrink-0" />
                <span className="w-full truncate text-center">
                  {route.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
