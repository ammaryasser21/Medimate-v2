'use client';

import Link from 'next/link';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';

export default function Footer() {
  return (
    <footer className="no-print border-t border-border bg-card">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <MedimateBrandMark size={30} />
              <span className="font-brand text-lg font-bold tracking-tight">
                Medimate
              </span>
            </Link>
            <p className="max-w-sm text-[14px] leading-[1.6] text-muted-foreground">
              Read back prescriptions, inspect lab ranges and check medication
              interactions in plain language.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[13px] font-semibold text-foreground">Tools</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CLINICAL_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-[14px] text-muted-foreground transition-colors hover:text-primary"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[13px] font-semibold text-foreground">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-[14px]">
              <li>
                <Link
                  href="/profile"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  My Health Record
                </Link>
              </li>
              <li>
                <Link
                  href="/profile?tab=favorites"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  Saved Medicines
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  Create account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-[13px] text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Medimate.</p>
          <p className="text-center sm:text-right">
            Informational support only. Always consult a licensed clinician for
            medical decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
