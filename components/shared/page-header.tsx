'use client';

import type { ComponentType, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MedicalIconProps } from '@/components/icons/medical-icons';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';
import { SampleDataChip } from '@/components/shared/sample-data-chip';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description: string;
  icon: ComponentType<MedicalIconProps>;
  actions?: ReactNode;
  showToolSwitcher?: boolean;
  showSampleChip?: boolean;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  showToolSwitcher = true,
  showSampleChip = true,
}: PageHeaderProps) {
  const pathname = usePathname();

  return (
    <div className="mb-6 space-y-4 border-b border-border pb-5 sm:mb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon size={22} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              {showSampleChip && <SampleDataChip />}
            </div>
            <p className="max-w-2xl text-[15px] leading-[1.6] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>

      {showToolSwitcher && (
        <nav
          aria-label="Switch clinical tool"
          className="no-print flex items-center gap-1.5 overflow-x-auto pt-1 scrollbar-none"
        >
          {CLINICAL_ROUTES.map((route) => {
            const active = pathname === route.href;
            return (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {route.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
