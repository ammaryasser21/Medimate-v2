'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ModeToggle } from '@/components/mode-toggle';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { AuthButtons } from '@/components/auth-buttons';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import { ComfortMenu } from '@/components/layout/comfort-menu';
import {
  CLINICAL_ROUTES,
  isWorkspaceRoute,
} from '@/components/layout/navigation-config';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const inWorkspace = isWorkspaceRoute(pathname);

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="container flex h-16 items-center justify-between gap-3"
      >
        <div className="flex min-w-0 items-center gap-4 xl:gap-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MedimateBrandMark size={34} />
            <div className="flex flex-col leading-none">
              <span className="font-brand text-base font-bold tracking-tight text-foreground sm:text-lg">
                Medimate
              </span>
              <span className="hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">
                PATIENT CARE
              </span>
            </div>
          </Link>

          {/* Editorial links on Landing/Auth pages (when Workspace bar is hidden) */}
          {!inWorkspace && (
            <div className="hidden items-center gap-1 xl:flex">
              {CLINICAL_ROUTES.slice(0, 5).map((route) => {
                const Icon = route.icon;
                return (
                  <Link
                    key={route.href}
                    href={route.href}
                    className={cn(
                      'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
                      pathname === route.href && 'bg-secondary text-primary'
                    )}
                  >
                    <Icon size={15} className="shrink-0 text-primary/80" />
                    <span>{route.shortLabel}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ComfortMenu />
          <ModeToggle />

          <div className="ml-1 hidden md:block">
            <AuthButtons />
          </div>

          {/* Mobile & Tablet Drawer */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-9 w-9 shrink-0 rounded-full',
                  inWorkspace ? 'md:hidden' : 'xl:hidden'
                )}
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-[360px] p-0">
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-2.5 border-b px-5 py-4">
                  <MedimateBrandMark size={30} />
                  <span className="font-brand text-lg font-bold tracking-tight">Medimate</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Clinical Tools
                  </p>
                  <div className="space-y-1">
                    {CLINICAL_ROUTES.map((route) => {
                      const Icon = route.icon;
                      const active = pathname === route.href;
                      return (
                        <Link
                          key={route.href}
                          href={route.href}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            'flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors',
                            active
                              ? 'bg-primary-soft text-primary'
                              : 'text-foreground hover:bg-secondary'
                          )}
                        >
                          <div
                            className={cn(
                              'mt-0.5 rounded-lg p-1.5',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-primary'
                            )}
                          >
                            <Icon size={16} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold">
                              {route.label}
                            </div>
                            <div className="line-clamp-1 text-xs text-muted-foreground">
                              {route.description}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t p-4">
                  <AuthButtons onNavigate={() => setIsOpen(false)} fullWidth />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
