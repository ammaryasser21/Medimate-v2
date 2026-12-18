'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SaveButton } from '@/components/save-button';
import type { LabTestResult } from '@/lib/types/medical';
import {
  computeGaugeMetrics,
  evaluateLabStatus,
  getLabStatusLabel,
  getLabStatusTone,
} from '@/lib/utils/clinical';
import { buildSafeInternalUrl } from '@/lib/security/sanitize';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

interface LabTestCardProps {
  test: LabTestResult;
  expanded: boolean;
  onToggleExpand: () => void;
  onSave?: () => Promise<boolean>;
}

function TrendIndicator({ trend }: { trend?: string }) {
  if (!trend) return null;
  switch (trend.toLowerCase()) {
    case 'up':
      return (
        <span
          className="inline-flex items-center gap-1 rounded-full bg-clinical-critical-soft px-2 py-0.5 text-[11px] font-medium text-clinical-critical"
          title="Trending upward"
        >
          <TrendingUp className="h-3 w-3" />
          Rising
        </span>
      );
    case 'down':
      return (
        <span
          className="inline-flex items-center gap-1 rounded-full bg-clinical-info-soft px-2 py-0.5 text-[11px] font-medium text-clinical-info"
          title="Trending downward"
        >
          <TrendingDown className="h-3 w-3" />
          Lower
        </span>
      );
    case 'stable':
      return (
        <span
          className="inline-flex items-center gap-1 rounded-full bg-clinical-safe-soft px-2 py-0.5 text-[11px] font-medium text-clinical-safe"
          title="Stable trend"
        >
          <Minus className="h-3 w-3" />
          Stable
        </span>
      );
    default:
      return null;
  }
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function LabTestCard({
  test,
  expanded,
  onToggleExpand,
  onSave,
}: LabTestCardProps) {
  const status = evaluateLabStatus(
    test.value,
    test.normalRange.min,
    test.normalRange.max
  );
  const tone = getLabStatusTone(status);
  const gauge = computeGaugeMetrics(
    test.value,
    test.normalRange.min,
    test.normalRange.max
  );

  const askAiUrl = buildSafeInternalUrl('/chatbot', {
    query: `Explain my ${test.name} lab result of ${test.value} ${test.unit} (normal range ${test.normalRange.min}-${test.normalRange.max} ${test.unit}).`,
  });

  return (
    <Card
      className={cn(
        'clinical-surface overflow-hidden rounded-2xl transition-all',
        test.critical && 'border-clinical-critical/45 ring-1 ring-clinical-critical/20'
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-base font-semibold text-foreground">
                {test.name}
              </h3>
              {test.critical && (
                <Badge className="gap-1 border-clinical-critical/30 bg-clinical-critical-soft text-clinical-critical hover:bg-clinical-critical-soft">
                  <AlertTriangle className="h-3 w-3" />
                  Critical
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="tabular-clinical text-xl font-bold text-foreground sm:text-2xl">
                {test.value}
                <span className="ml-1 text-xs font-normal text-muted-foreground sm:text-sm">
                  {test.unit}
                </span>
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                  tone.badge
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full', tone.dot)} />
                {getLabStatusLabel(status)}
              </span>
              <TrendIndicator trend={test.trend} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary"
              asChild
            >
              <Link href={askAiUrl} title={`Ask Doctor AI about ${test.name}`}>
                <MessageSquare className="h-4 w-4" />
              </Link>
            </Button>
            {onSave && (
              <SaveButton
                onSave={onSave}
                size="icon"
                variant="ghost"
                iconOnly
                label={`Save ${test.name}`}
                className="h-8 w-8 rounded-full"
              />
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-muted-foreground"
              onClick={onToggleExpand}
              aria-expanded={expanded}
              aria-label={expanded ? 'Hide clinical details' : 'Show clinical details'}
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Visual Range Gauge */}
        <div className="mt-4 sm:mt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
            <span className="shrink-0">Low</span>
            <span className="tabular-clinical truncate text-center">
              Ref: {test.normalRange.min} – {test.normalRange.max} {test.unit}
            </span>
            <span className="shrink-0">High</span>
          </div>
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary">
            {/* Optimal Range Band */}
            <div
              className="absolute inset-y-0 rounded-full bg-clinical-safe/25"
              style={{
                left: `${gauge.normalStartPct}%`,
                width: `${gauge.normalWidthPct}%`,
              }}
            />
            {/* Patient Value Marker */}
            <div
              className={cn(
                'absolute top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card shadow-sm',
                tone.dot
              )}
              style={{ left: `${gauge.markerPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Expandable Clinical Details */}
      {expanded && (
        <div className="space-y-4 border-t border-border/70 bg-secondary/40 p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {test.category && (
              <div>
                <div className="text-xs text-muted-foreground">Category</div>
                <div className="font-medium text-foreground">{test.category}</div>
              </div>
            )}
            {typeof test.percentile === 'number' && (
              <div>
                <div className="text-xs text-muted-foreground">Percentile</div>
                <div className="tabular-clinical font-medium text-foreground">
                  {formatOrdinal(test.percentile)}
                </div>
              </div>
            )}
            <div>
              <div className="text-xs text-muted-foreground">Measured</div>
              <div className="tabular-clinical font-medium text-foreground">
                {test.value} {test.unit}
              </div>
            </div>
            {test.lastUpdated && (
              <div>
                <div className="text-xs text-muted-foreground">Updated</div>
                <div className="font-medium text-foreground">
                  {test.lastUpdated}
                </div>
              </div>
            )}
          </div>

          {test.interpretation && (
            <div className="rounded-xl border border-border/70 bg-card p-3.5">
              <div className="text-xs font-semibold uppercase tracking-wide text-primary">
                Clinical Interpretation
              </div>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {test.interpretation}
              </p>
            </div>
          )}

          {test.critical && (
            <div className="flex items-start gap-2.5 rounded-xl border border-clinical-critical/30 bg-clinical-critical-soft p-3.5 text-sm text-clinical-critical">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                This result is flagged as critical. Please share this report with
                your physician promptly for medical evaluation.
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
