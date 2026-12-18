'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HeroDecode } from '@/components/hero-decode';

const TOOLKIT_INDEX = [
  {
    num: '01',
    href: '/chatbot',
    title: 'Ask Doctor AI',
    description: 'Ask a question about a symptom, a dose or a lab number.',
  },
  {
    num: '02',
    href: '/prescription',
    title: 'Scan Prescription',
    description: 'Turn a paper prescription photo into a clear daily schedule.',
  },
  {
    num: '03',
    href: '/medical-tests',
    title: 'Medical Tests',
    description: 'Plot lab biomarkers against their normal reference ranges.',
  },
  {
    num: '04',
    href: '/drug-interactions',
    title: 'Drug Interactions',
    description: 'Screen a primary medication against other medicines you take.',
  },
  {
    num: '05',
    href: '/recommendation',
    title: 'Medicine Guide',
    description: 'Look up drug classes, common uses and known side effects.',
  },
  {
    num: '06',
    href: '/profile',
    title: 'My Health',
    description: 'Keep saved prescriptions, lab reports and bookmarked medicines.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Upload',
    description: 'Take or choose a photo of a prescription or lab report.',
  },
  {
    num: '02',
    title: 'Extract',
    description: 'Read back each medication, dose, daily timing and biomarker.',
  },
  {
    num: '03',
    title: 'Check',
    description: 'Review interaction alerts and reference-range flags before acting.',
  },
];

export function HomePageView() {
  return (
    <div className="flex flex-col bg-background">
      {/* P1-2: Decode Plate Hero */}
      <HeroDecode />

      {/* P2-1: Numbered Toolkit Index */}
      <section className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Care tools
          </h2>
          <p className="text-[15px] text-muted-foreground">
            Six tools built around everyday patient documents and questions.
          </p>
        </div>

        <ol className="grid grid-cols-1 border-t border-border lg:grid-cols-2 lg:gap-x-12">
          {TOOLKIT_INDEX.map((tool) => (
            <li key={tool.href} className="border-b border-border">
              <Link
                href={tool.href}
                className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-primary"
              >
                <div className="flex min-w-0 items-baseline gap-4">
                  <span className="tabular-clinical shrink-0 text-[13px] font-medium text-muted-foreground">
                    {tool.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-heading text-[20px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                      {tool.title}
                    </h3>
                    <p className="mt-1 text-[15px] leading-[1.6] text-muted-foreground">
                      {tool.description}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* P2-2: Three-Step How It Works Strip */}
      <section className="w-full border-y border-border bg-card">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            How it works
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="relative flex flex-col gap-2 md:pr-8"
              >
                <div className="flex items-center gap-3">
                  <span className="tabular-clinical text-[13px] font-semibold text-primary">
                    {step.num}
                  </span>
                  <h3 className="font-heading text-[20px] font-semibold text-foreground">
                    {step.title}
                  </h3>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden h-px flex-1 bg-border md:block"
                    />
                  )}
                </div>
                <p className="text-[15px] leading-[1.6] text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flat Closing Action Band (No Gradient Wash) */}
      <section className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius)] border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl space-y-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
              Start with a document or a question
            </h2>
            <p className="text-[15px] leading-[1.6] text-muted-foreground">
              Open any tool immediately, or create an account to save scanned
              prescriptions and lab reports for your next visit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/prescription"
              className="inline-flex h-[44px] items-center justify-center rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-95"
            >
              Scan a prescription
            </Link>
            <Link
              href="/register"
              className="text-[15px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              Create account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
