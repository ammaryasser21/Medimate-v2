'use client';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Clock, X } from 'lucide-react';

interface SlowLoadingHintProps {
  isSlow: boolean;
  message?: string;
  onCancel?: () => void;
}

export function SlowLoadingHint({
  isSlow,
  message = 'Still working — the medical service is taking a little longer than usual.',
  onCancel,
}: SlowLoadingHintProps) {
  if (!isSlow) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-clinical-caution/30 bg-clinical-caution-soft/75 px-3.5 py-2.5 text-xs text-clinical-caution"
    >
      <div className="flex items-center gap-2">
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span>{message}</span>
      </div>
      {onCancel && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 rounded-full px-2.5 text-xs text-clinical-caution hover:bg-card"
          onClick={onCancel}
        >
          <X className="h-3 w-3" />
          Cancel
        </Button>
      )}
    </div>
  );
}

export function PrescriptionSkeleton({
  stage,
  isSlow,
  onCancel,
}: {
  stage?: string | null;
  isSlow?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Analyzing prescription">
      {stage && (
        <p className="text-xs font-medium text-primary">{stage}</p>
      )}
      <SlowLoadingHint isSlow={Boolean(isSlow)} onCancel={onCancel} />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-16 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      {[1, 2, 3].map((item) => (
        <Card key={item} className="overflow-hidden rounded-2xl border border-border/70">
          <div className="bg-primary-soft/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-56" />
              </div>
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
            <div className="flex justify-between border-t border-border/60 pt-3">
              <Skeleton className="h-7 w-24 rounded-lg" />
              <Skeleton className="h-7 w-28 rounded-lg" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function LabSummarySkeleton({
  stage,
  isSlow,
  onCancel,
}: {
  stage?: string | null;
  isSlow?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col space-y-5" aria-busy="true" aria-label="Analyzing lab tests">
      {stage && <p className="text-xs font-medium text-primary">{stage}</p>}
      <SlowLoadingHint isSlow={Boolean(isSlow)} onCancel={onCancel} />
      <div className="grid grid-cols-3 gap-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="rounded-2xl border border-border/70 p-4">
            <Skeleton className="mx-auto h-7 w-10" />
            <Skeleton className="mx-auto mt-2 h-3 w-12" />
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-2xl border border-border/70 p-4">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-10" />
        </div>
        <Skeleton className="h-2.5 w-full rounded-full" />
        <Skeleton className="h-3 w-36" />
      </div>
      <Skeleton className="mt-auto h-10 w-full rounded-full" />
    </div>
  );
}

export function InteractionResultsSkeleton({
  isSlow,
  onCancel,
}: {
  isSlow?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Checking drug interactions">
      <SlowLoadingHint isSlow={Boolean(isSlow)} onCancel={onCancel} />
      <Card className="clinical-surface rounded-2xl p-6">
        <Skeleton className="mb-4 h-5 w-48" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </Card>
      {[1, 2, 3].map((n) => (
        <Card key={n} className="clinical-surface rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-8 w-8 rounded-xl" />
              <Skeleton className="h-5 w-32" />
            </div>
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function MedicineCatalogSkeleton({
  isSlow,
  onCancel,
}: {
  isSlow?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading medicine guide">
      <SlowLoadingHint isSlow={Boolean(isSlow)} onCancel={onCancel} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Card key={idx} className="clinical-surface overflow-hidden rounded-2xl">
            <div className="border-b border-border/70 bg-primary-soft/35 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-36" />
                  <div className="flex gap-1.5">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </div>
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            <div className="space-y-4 p-5">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
              <div className="flex justify-between border-t border-border/60 pt-3">
                <Skeleton className="h-8 w-16 rounded-lg" />
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function HistoryListSkeleton({
  isSlow,
  onCancel,
}: {
  isSlow?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="space-y-3.5" aria-busy="true" aria-label="Loading medical history">
      <SlowLoadingHint isSlow={Boolean(isSlow)} onCancel={onCancel} />
      {[1, 2, 3].map((n) => (
        <Card key={n} className="clinical-surface rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ProfilePageSkeleton() {
  return (
    <div className="container max-w-6xl space-y-6 py-6 sm:py-8" aria-busy="true">
      <div className="flex items-center gap-3.5 border-b border-border/70 pb-5">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
      <Skeleton className="h-44 w-full rounded-3xl" />
      <Card className="clinical-surface space-y-5 rounded-3xl p-6">
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      </Card>
    </div>
  );
}
