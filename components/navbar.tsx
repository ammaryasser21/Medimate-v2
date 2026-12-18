'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ModeToggle } from '@/components/mode-toggle';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { AuthButtons } from '@/components/auth-buttons';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import {
  ComfortControlsList,
  ComfortMenu,
} from '@/components/layout/comfort-menu';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg"
          >
            <MedimateBrandMark size={34} />
            <span className="font-brand text-base font-bold tracking-tight text-foreground sm:text-lg">
              Medimate
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {CLINICAL_ROUTES.slice(0, 5).map((route) => {
              const active = pathname === route.href;
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  className={cn(
                    'whitespace-nowrap rounded-full px-3 py-1.5 text-[14px] font-medium transition-colors',
                    active
                      ? 'bg-secondary text-primary'
                      : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                  )}
                >
                  {route.shortLabel}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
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
                className="h-9 w-9 shrink-0 rounded-full lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-[360px] p-0">
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
                  <MedimateBrandMark size={30} />
                  <span className="font-brand text-lg font-bold tracking-tight">
                    Medimate
                  </span>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto p-4">
                  <div>
                    <p className="mb-2 px-2 text-[13px] font-semibold text-muted-foreground">
                      Tools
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
                            <Icon size={18} className="mt-0.5 shrink-0 text-primary" />
                            <div className="min-w-0">
                              <div className="text-[14px] font-semibold">
                                {route.label}
                              </div>
                              <div className="line-clamp-1 text-[13px] text-muted-foreground">
                                {route.description}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-border pt-4">
                    <p className="mb-3 text-[13px] font-semibold text-muted-foreground">
                      Reading comfort (Aa)
                    </p>
                    <ComfortControlsList />
                  </div>
                </div>

                <div className="border-t border-border p-4">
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
