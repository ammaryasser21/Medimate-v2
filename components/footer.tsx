'use client';

import Link from 'next/link';
import { MedimateBrandMark } from '@/components/icons/medical-icons';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print border-t border-border/80 bg-card">
      <div className="container py-10 sm:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <MedimateBrandMark size={30} />
              <span className="font-brand text-lg font-bold tracking-tight">Medimate</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A calm, patient-centered medical companion helping you understand
              prescriptions, interpret lab reports, and verify medication safety
              with clarity.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/60 px-3 py-1 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Privacy-First Clinical Design</span>
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Clinical Tools
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CLINICAL_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-sm text-foreground/80 transition-colors hover:text-primary"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account & Care
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/profile"
                  className="text-foreground/80 transition-colors hover:text-primary"
                >
                  My Health Record
                </Link>
              </li>
              <li>
                <Link
                  href="/profile?tab=favorites"
                  className="text-foreground/80 transition-colors hover:text-primary"
                >
                  Saved Medicines
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-foreground/80 transition-colors hover:text-primary"
                >
                  Patient Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-foreground/80 transition-colors hover:text-primary"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Medimate. Built for clearer patient care.</p>
          <p className="text-center sm:text-right">
            Informational support only — always consult a licensed clinician for medical decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
