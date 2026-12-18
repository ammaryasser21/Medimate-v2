'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  MOBILE_TAB_ROUTES,
  isWorkspaceRoute,
} from '@/components/layout/navigation-config';

/**
 * Mobile bottom navigation bar (5 concise items so nothing truncates at 390px).
 * Desktop navigation lives solely in the primary header and in-page tool switcher.
 */
export function WorkspaceNavBar() {
  const pathname = usePathname();
  if (!isWorkspaceRoute(pathname)) return null;

  return (
    <nav
      aria-label="Mobile workspace navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {MOBILE_TAB_ROUTES.map((route) => {
          const Icon = route.icon;
          const active = pathname === route.href;
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[12px] font-medium leading-none transition-colors',
                active
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon size={18} className="shrink-0" />
              <span className="whitespace-nowrap text-center">
                {route.mobileLabel}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
