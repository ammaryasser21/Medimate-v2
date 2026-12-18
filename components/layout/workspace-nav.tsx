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
      {/* Desktop Calm Clinical Tool Strip */}
      <div className="no-print hidden border-b border-border/70 bg-card/85 backdrop-blur-md md:block">
        <div className="container flex h-12 items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {CLINICAL_ROUTES.map((route) => {
              const Icon = route.icon;
              const active = pathname === route.href;
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  className={cn(
                    'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all lg:text-sm',
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <Icon size={15} />
                  <span className="lg:hidden">{route.shortLabel}</span>
                  <span className="hidden lg:inline">{route.label}</span>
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
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 px-1 py-1.5 backdrop-blur-lg md:hidden"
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
                  'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors',
                  active
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon size={18} />
                <span className="truncate max-w-[56px]">{route.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
