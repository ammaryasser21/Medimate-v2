import type { ReactNode } from 'react';
import Link from 'next/link';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  panelTitle: string;
  panelSubtitle: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  panelTitle,
  panelSubtitle,
  children,
}: AuthShellProps) {
  return (
    <div className="container flex min-h-[calc(100dvh-4.5rem)] items-center justify-center py-6 sm:py-12">
      <div className="clinical-surface grid w-full max-w-5xl overflow-hidden rounded-3xl lg:grid-cols-12">
        {/* Form Side */}
        <div className="flex flex-col justify-center p-5 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div className="space-y-2">
              <Link href="/" className="inline-flex items-center gap-2">
                <MedimateBrandMark size={32} />
                <span className="font-brand text-lg font-bold tracking-tight">Medimate</span>
              </Link>
              <h1 className="pt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                {title}
              </h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>

        {/* Companion Panel */}
        <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:col-span-5 lg:flex">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-[13px] font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Protected Patient Space</span>
          </div>

          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold leading-snug">
              {panelTitle}
            </h2>
            <p className="text-[15px] leading-relaxed text-primary-foreground/85">
              {panelSubtitle}
            </p>
            <ul className="space-y-2.5 pt-2 text-[14px] text-primary-foreground/90">
              {[
                'Save scanned prescriptions and lab reports',
                'Export organized PDF health summaries',
                'Bookmark frequently used medications',
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[13px] text-primary-foreground/75">
            Session tokens stay scoped to your active browser tab.
          </p>
        </div>
      </div>
    </div>
  );
}
