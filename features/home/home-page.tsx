'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';
import {
  ComfortEyeIcon,
  LabVialIcon,
  MedimateBrandMark,
  MoleculeShieldIcon,
  RxScanIcon,
  StethoscopePulseIcon,
} from '@/components/icons/medical-icons';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const PATIENT_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Clinical Clarity, Not Jargon',
    description:
      'Every lab range, dosage schedule, and interaction warning is translated into calm, plain patient language.',
  },
  {
    icon: ComfortEyeIcon,
    title: 'Built for Visual Comfort',
    description:
      'Warm low-glare surfaces, generous typography, and a built-in Comfort Mode with larger text and high contrast.',
  },
  {
    icon: Lock,
    title: 'Privacy-First by Architecture',
    description:
      'Sanitized uploads, session-scoped authentication, and strict client-side validation keep your records protected.',
  },
  {
    icon: Clock,
    title: 'Ready Whenever You Need Care',
    description:
      'Check symptoms at 2 AM, verify a new prescription at the pharmacy, or prepare organized lab reports for your doctor.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Dr. Sarah Johnson',
    role: 'Cardiologist',
    initials: 'SJ',
    quote:
      'Patients arrive much calmer and better informed when they can actually read their lab ranges and medication timings clearly.',
  },
  {
    name: 'Dr. Michael Chen',
    role: 'Family Physician',
    initials: 'MC',
    quote:
      'The prescription scanner and drug interaction checker help catch avoidable medication mix-ups before they become emergencies.',
  },
  {
    name: 'Emily Rodriguez, PharmD',
    role: 'Clinical Pharmacist',
    initials: 'ER',
    quote:
      'Having dosage instructions, food timing, and interaction alerts in one gentle interface makes adherence far easier for older patients.',
  },
];

export function HomePageView() {
  return (
    <div className="flex flex-col">
      {/* Calm Clinical Hero */}
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-primary-soft/55 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-[340px] w-[340px] rounded-full bg-clinical-info/10 blur-3xl"
        />

        <div className="container relative py-10 sm:py-16 lg:py-24">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-6">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-soft sm:px-3.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-clinical-safe" />
                <span>Calm, Patient-Centered Medical Companion</span>
              </div>

              <h1 className="font-heading text-[1.75rem] font-bold leading-[1.2] tracking-tight text-foreground sm:text-4xl lg:text-[3rem] lg:leading-[1.14]">
                Understand your health with{' '}
                <span className="text-primary">calm clinical clarity</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-lg">
                Medimate turns confusing prescriptions, lab reports, and medication
                questions into clear, reassuring guidance—designed from the ground
                up for patient comfort and safety.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 w-full gap-2 rounded-full px-6 text-sm shadow-soft sm:w-auto sm:px-7 sm:text-base"
                  asChild
                >
                  <Link href="/chatbot">
                    Ask Doctor AI
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full gap-2 rounded-full bg-card px-6 text-sm sm:w-auto sm:text-base"
                  asChild
                >
                  <Link href="/prescription">
                    <RxScanIcon size={18} className="shrink-0 text-primary" />
                    Scan a Prescription
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 border-t border-border/80 pt-5 sm:gap-4 sm:pt-6">
                <div className="min-w-0">
                  <div className="tabular-clinical font-heading text-lg font-bold text-foreground sm:text-2xl">
                    24/7
                  </div>
                  <div className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
                    AI Care Guidance
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="tabular-clinical font-heading text-lg font-bold text-foreground sm:text-2xl">
                    5 Tools
                  </div>
                  <div className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
                    Unified Care Suite
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="tabular-clinical font-heading text-lg font-bold text-foreground sm:text-2xl">
                    100%
                  </div>
                  <div className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
                    Patient Comfort
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Clinical Preview Card */}
            <div className="min-w-0 lg:col-span-6">
              <div className="clinical-surface relative rounded-3xl p-4 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <MedimateBrandMark size={30} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate font-heading text-sm font-semibold">
                        Patient Care Snapshot
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Live preview of your clinical workspace
                      </div>
                    </div>
                  </div>
                  <Badge className="shrink-0 rounded-full border-clinical-safe/30 bg-clinical-safe-soft text-clinical-safe hover:bg-clinical-safe-soft">
                    All Systems Calm
                  </Badge>
                </div>

                <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-3.5">
                  <Link
                    href="/medical-tests"
                    className="group block rounded-2xl border border-border/70 bg-background/70 p-3.5 transition-all hover:border-primary/40 hover:bg-card sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                          <LabVialIcon size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">
                            Hemoglobin (Hb)
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Reference: 12.0 – 16.0 g/dL
                          </div>
                        </div>
                      </div>
                      <span className="tabular-clinical shrink-0 rounded-full bg-clinical-safe-soft px-2.5 py-1 text-xs font-semibold text-clinical-safe">
                        13.4 g/dL • Normal
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="ml-[35%] h-full w-[40%] rounded-full bg-clinical-safe/50" />
                    </div>
                  </Link>

                  <Link
                    href="/drug-interactions"
                    className="group block rounded-2xl border border-border/70 bg-background/70 p-3.5 transition-all hover:border-primary/40 hover:bg-card sm:p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-clinical-caution-soft text-clinical-caution">
                          <MoleculeShieldIcon size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">
                            Medication Safety Guard
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Simvastatin + Clarithromycin interaction flagged
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                  </Link>

                  <Link
                    href="/chatbot"
                    className="group block rounded-2xl border border-primary/20 bg-primary-soft/50 p-3.5 transition-all hover:border-primary/45 sm:p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <StethoscopePulseIcon size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-foreground">
                          Ask Doctor AI anything
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          “Can I take Ibuprofen and Paracetamol together?”
                        </div>
                      </div>
                      <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Clinical Suite */}
      <section className="container py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Everything in One Calm Place
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Your Personal Care Toolkit
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Every feature is organized around clear patient workflows—no clutter,
            no guesswork, and fast clinical answers when you need them.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {CLINICAL_ROUTES.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="clinical-surface-hover group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground">
                    {tool.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  <span>Open tool</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Patient Comfort & Architecture Pillars */}
      <section className="border-y border-border/70 bg-secondary/45 py-12 sm:py-16 lg:py-20">
        <div className="container">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Designed Around Patient Comfort
              </p>
              <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Healthcare software that lowers anxiety instead of raising it
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Whether you are double-checking a loved one’s evening medications or
                reviewing new bloodwork, Medimate pairs soothing visual hierarchy
                with accessible reading controls.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-foreground/90">
                {[
                  'One-click Comfort Mode in the header (Larger Text, High Contrast, Reduced Motion)',
                  'Export clean PDF summaries ready to share with your physician',
                  'Privacy-first design with sanitized uploads and strict clinical safety notices',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clinical-safe" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {PATIENT_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card
                    key={pillar.title}
                    className="clinical-surface rounded-2xl p-5"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-semibold">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Clinician Voices */}
      <section className="container py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Trusted Perspectives
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Appreciated by Clinicians & Patients
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card
              key={t.name}
              className="clinical-surface flex flex-col justify-between rounded-2xl p-6"
            >
              <p className="text-sm leading-relaxed text-foreground/90">
                “{t.quote}”
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft font-heading text-sm font-bold text-primary">
                  {t.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">
                    {t.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Final Calm CTA */}
      <section className="container pb-12 sm:pb-16 lg:pb-20">
        <div className="clinical-gradient overflow-hidden rounded-3xl px-5 py-10 text-center text-white shadow-elevated sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Ready for calmer, clearer health management?
            </h2>
            <p className="text-sm text-white/85 sm:text-base">
              Start immediately with any clinical tool, or create your personal
              health profile to save prescriptions and lab reports securely.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button
                size="lg"
                variant="secondary"
                className="h-12 w-full rounded-full bg-white px-7 font-semibold text-primary hover:bg-white/90 sm:w-auto"
                asChild
              >
                <Link href="/register">Create Patient Account</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-white/30 bg-white/10 px-7 font-semibold text-white hover:bg-white/20 hover:text-white sm:w-auto"
                asChild
              >
                <Link href="/drug-interactions">Try Drug Safety Checker</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
