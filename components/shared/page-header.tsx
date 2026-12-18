import type { ComponentType, ReactNode } from 'react';
import type { MedicalIconProps } from '@/components/icons/medical-icons';

interface PageHeaderProps {
  title: string;
  description: string;
  icon: ComponentType<MedicalIconProps>;
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  eyebrow,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-4 border-b border-border/70 pb-4 sm:mb-7 sm:pb-5 md:flex-row md:items-end">
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-3.5">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-sm sm:h-12 sm:w-12">
          <Icon size={22} />
        </div>
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary sm:text-xs">
              {eyebrow}
            </p>
          )}
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm lg:text-base">
            {description}
          </p>
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
