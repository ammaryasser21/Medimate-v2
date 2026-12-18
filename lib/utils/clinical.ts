import type { LabTestResult } from '@/lib/types/medical';

export type LabRangeStatus = 'low' | 'normal' | 'high';

export function evaluateLabStatus(
  value: number,
  min: number,
  max: number
): LabRangeStatus {
  if (value < min) return 'low';
  if (value > max) return 'high';
  return 'normal';
}

export function getLabStatusLabel(status: LabRangeStatus): string {
  switch (status) {
    case 'low':
      return 'Below Range';
    case 'high':
      return 'Above Range';
    default:
      return 'Within Normal';
  }
}

export function getLabStatusTone(status: LabRangeStatus): {
  text: string;
  badge: string;
  dot: string;
} {
  switch (status) {
    case 'low':
      return {
        text: 'text-clinical-info',
        badge:
          'bg-clinical-info-soft text-clinical-info border border-clinical-info/25',
        dot: 'bg-clinical-info',
      };
    case 'high':
      return {
        text: 'text-clinical-critical',
        badge:
          'bg-clinical-critical-soft text-clinical-critical border border-clinical-critical/25',
        dot: 'bg-clinical-critical',
      };
    default:
      return {
        text: 'text-clinical-safe',
        badge:
          'bg-clinical-safe-soft text-clinical-safe border border-clinical-safe/25',
        dot: 'bg-clinical-safe',
      };
  }
}

/**
 * Computes clamped [0..100] horizontal positions for a lab value range gauge
 * so extreme outliers never clip outside the card container.
 */
export function computeGaugeMetrics(
  value: number,
  min: number,
  max: number
): {
  normalStartPct: number;
  normalWidthPct: number;
  markerPct: number;
} {
  const safeMax = max > 0 ? max : 1;
  const scaleMax = Math.max(safeMax * 1.5, value * 1.1, safeMax + 1);
  const clamp = (n: number) => Math.max(2, Math.min(98, n));

  const normalStartPct = Math.max(0, Math.min(100, (min / scaleMax) * 100));
  const normalEndPct = Math.max(
    normalStartPct,
    Math.min(100, (safeMax / scaleMax) * 100)
  );
  const markerPct = clamp((value / scaleMax) * 100);

  return {
    normalStartPct,
    normalWidthPct: Math.max(4, normalEndPct - normalStartPct),
    markerPct,
  };
}

export function summarizeLabResults(results: LabTestResult[]) {
  if (!results.length) {
    return { normal: 0, high: 0, low: 0, critical: 0, score: 0 };
  }

  let normal = 0;
  let high = 0;
  let low = 0;
  let critical = 0;

  for (const r of results) {
    if (r.critical) critical += 1;
    const status = evaluateLabStatus(r.value, r.normalRange.min, r.normalRange.max);
    if (status === 'normal') normal += 1;
    else if (status === 'high') high += 1;
    else low += 1;
  }

  const score = Math.round((normal / results.length) * 100);
  return { normal, high, low, critical, score };
}

export async function copyToClipboardSafe(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
