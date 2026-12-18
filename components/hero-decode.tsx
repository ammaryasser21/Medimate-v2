'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DecodedRow {
  id: number;
  marker: string;
  time: string;
  drug: string;
  status: 'Normal' | 'Check';
  note: string;
  handwritten: string;
  markerLeftPct: number;
  markerTopPct: number;
}

const DECODED_ROWS: DecodedRow[] = [
  {
    id: 0,
    marker: '01',
    time: '08:00',
    drug: 'Amoxicillin 500 mg',
    status: 'Normal',
    note: '1 capsule with breakfast',
    handwritten: 'Amox. 500mg, 1 cap q8h x7d',
    markerLeftPct: 16,
    markerTopPct: 38,
  },
  {
    id: 1,
    marker: '02',
    time: '14:00',
    drug: 'Simvastatin 20 mg',
    status: 'Check',
    note: 'Check antibiotic interaction',
    handwritten: 'Simvastatin 20mg, 1 tab daily',
    markerLeftPct: 50,
    markerTopPct: 57,
  },
  {
    id: 2,
    marker: '03',
    time: '22:00',
    drug: 'Omeprazole 20 mg',
    status: 'Normal',
    note: '1 capsule before rest',
    handwritten: 'Omeprazole 20mg, 1 cap OD',
    markerLeftPct: 82,
    markerTopPct: 76,
  },
];

export function HeroDecode() {
  const [activeId, setActiveId] = useState<number | null>(null);

  return (
    <section className="w-full border-b border-border bg-background">
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left: Columns 1-6 */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-6">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              MEDIMATE / PRESCRIPTION SCAN
            </p>

            <h1 className="text-left font-heading text-[32px] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-[42px] lg:text-[48px]">
              Your prescription,
              <span className="block text-primary">
                read back in plain language.
              </span>
            </h1>

            <p className="max-w-[33rem] text-[15px] leading-[1.6] text-muted-foreground sm:text-[17px]">
              Photograph the paper you were handed. Get the medicine, the dose,
              the time of day, and the interaction it needs checked.
            </p>

            <div className="flex flex-col items-start gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
              <Link
                href="/prescription"
                className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-95 sm:w-auto"
              >
                <span>Scan a prescription</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/prescription?sample=1"
                className="text-[15px] font-medium text-foreground underline-offset-4 hover:underline"
              >
                or try the sample
              </Link>
            </div>

            <p className="pt-1 text-[13px] text-muted-foreground">
              Photo in. Medication, dose, schedule, interaction check out.
            </p>
          </div>

          {/* Right: Columns 7-12 — The Decode Plate */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-card">
              {/* Top Half: Cropped Paper Prescription Photograph */}
              <div
                className="relative h-[180px] overflow-hidden border-b border-border bg-secondary/40 sm:h-[210px]"
                aria-label="Sample handwritten prescription preview"
              >
                {/* Paper surface rotated 1.5deg, cropped to top third */}
                <div className="absolute inset-x-4 top-3 bottom-[-36px] origin-top-left rotate-[1.5deg] rounded-t-[var(--radius)] border border-border bg-card px-5 pt-4 sm:inset-x-6 sm:px-6">
                  {/* Minimal Rx header on paper */}
                  <div className="flex items-center justify-between border-b border-border pb-2 text-[11px] text-muted-foreground">
                    <span className="font-semibold text-foreground">Rx Clinic Slip</span>
                    <span className="tabular-clinical">18 / 12</span>
                  </div>

                  {/* Three handwritten-style lines */}
                  <div className="mt-3 space-y-4">
                    {DECODED_ROWS.map((row) => {
                      const isActive = activeId === row.id;
                      return (
                        <div
                          key={row.id}
                          className="relative flex items-center justify-between border-b border-border/60 pb-1.5"
                        >
                          <span
                            className={cn(
                              'truncate font-sans text-[13px] italic tracking-wide text-foreground/80 transition-colors',
                              isActive && 'text-foreground underline decoration-primary decoration-2 underline-offset-4'
                            )}
                          >
                            {row.handwritten}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Numbered markers 01 02 03 with 1px vertical leader lines dropping into lower half */}
                {DECODED_ROWS.map((row, idx) => {
                  const isActive = activeId === row.id;
                  return (
                    <div
                      key={row.marker}
                      className="animate-decode-marker pointer-events-none absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
                      style={{
                        left: `${row.markerLeftPct}%`,
                        top: `${row.markerTopPct}%`,
                        animationDelay: `${idx * 120}ms`,
                      }}
                    >
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border border-primary bg-card text-[10px] font-semibold leading-none text-primary transition-shadow',
                          isActive && 'ring-2 ring-primary ring-offset-1 ring-offset-card'
                        )}
                      >
                        {row.marker}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'w-px flex-1 bg-primary/50 transition-colors',
                          isActive && 'bg-primary'
                        )}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Bottom Half: Decoded Schedule Rows */}
              <div className="divide-y divide-border bg-card">
                {DECODED_ROWS.map((row, idx) => {
                  const isActive = activeId === row.id;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onMouseEnter={() => setActiveId(row.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(row.id)}
                      onBlur={() => setActiveId(null)}
                      className={cn(
                        'animate-decode-row flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors sm:px-5',
                        isActive ? 'bg-secondary/60' : 'hover:bg-secondary/35'
                      )}
                      style={{ animationDelay: `${idx * 120}ms` }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="tabular-clinical shrink-0 rounded-md bg-secondary px-2 py-1 text-[13px] font-medium text-secondary-foreground">
                          {row.time}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[15px] font-semibold leading-snug text-foreground">
                            {row.drug}
                          </div>
                          <div className="truncate text-[13px] text-muted-foreground">
                            {row.note}
                          </div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-medium',
                          row.status === 'Normal'
                            ? 'bg-brand-accent/15 text-foreground'
                            : 'bg-primary/15 text-primary'
                        )}
                      >
                        {row.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-2.5 text-[12px] text-muted-foreground">
              Sample prescription. Not medical advice.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
