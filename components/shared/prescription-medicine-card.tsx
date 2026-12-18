'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SaveButton } from '@/components/save-button';
import type { ExtractedMedicine } from '@/lib/types/medical';
import { buildSafeInternalUrl } from '@/lib/security/sanitize';
import { copyToClipboardSafe } from '@/lib/utils/clinical';
import { AlertService } from '@/lib/alerts';
import {
  AlertTriangle,
  CheckCircle2,
  Clipboard,
  Clock,
  Droplets,
  MessageSquare,
  Moon,
  Pill,
  Search,
  Sun,
  Utensils,
} from 'lucide-react';

interface PrescriptionMedicineCardProps {
  medicine: ExtractedMedicine;
  onSave?: () => Promise<boolean>;
  saveDisabled?: boolean;
}

function ScheduleIcon({ timeOfDay }: { timeOfDay?: string }) {
  switch (timeOfDay) {
    case 'morning':
      return <Sun className="h-3.5 w-3.5 text-clinical-caution" />;
    case 'afternoon':
      return <Sun className="h-3.5 w-3.5 text-clinical-caution" />;
    case 'evening':
    case 'night':
      return <Moon className="h-3.5 w-3.5 text-clinical-info" />;
    default:
      return <Clock className="h-3.5 w-3.5 text-primary" />;
  }
}

export function PrescriptionMedicineCard({
  medicine,
  onSave,
  saveDisabled = false,
}: PrescriptionMedicineCardProps) {
  const handleCopy = async () => {
    const summary = [
      medicine.name,
      medicine.dosage && `Dosage: ${medicine.dosage}`,
      medicine.frequency && `Schedule: ${medicine.frequency}`,
      medicine.duration && `Duration: ${medicine.duration}`,
    ]
      .filter(Boolean)
      .join(' • ');

    const ok = await copyToClipboardSafe(summary);
    if (ok) {
      AlertService.success(`Copied ${medicine.name} details to clipboard.`);
    } else {
      AlertService.error('Could not copy to clipboard.');
    }
  };

  const askAiUrl = buildSafeInternalUrl('/chatbot', {
    query: `Tell me about ${medicine.name}, including how to take it safely and possible side effects.`,
  });

  const guideUrl = buildSafeInternalUrl('/recommendation', {
    search: medicine.name.split(' ')[0],
  });

  return (
    <Card className="clinical-surface overflow-hidden rounded-2xl">
      <div className="border-b border-border/70 bg-primary-soft/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-base font-semibold text-foreground">
                {medicine.name}
              </h3>
              {medicine.category && (
                <Badge
                  variant="secondary"
                  className="rounded-full bg-card text-xs font-medium text-primary"
                >
                  {medicine.category}
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
              {medicine.frequency && (
                <span className="inline-flex items-center gap-1">
                  <ScheduleIcon timeOfDay={medicine.timeOfDay} />
                  {medicine.frequency}
                </span>
              )}
              {medicine.withFood && (
                <span className="inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 font-medium text-foreground/80">
                  <Utensils className="h-3 w-3 text-primary" />
                  With food
                </span>
              )}
              {medicine.withWater && (
                <span className="inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 font-medium text-foreground/80">
                  <Droplets className="h-3 w-3 text-clinical-info" />
                  With water
                </span>
              )}
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 rounded-full text-primary hover:bg-card"
            asChild
          >
            <Link href={askAiUrl} title={`Ask Doctor AI about ${medicine.name}`}>
              <MessageSquare className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-3.5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Pill className="h-4 w-4 text-primary" />
            {medicine.dosage || 'Dosage as prescribed'}
          </span>
          {medicine.duration && (
            <>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{medicine.duration}</span>
            </>
          )}
        </div>

        {medicine.instructions && medicine.instructions.length > 0 && (
          <ul className="space-y-1.5">
            {medicine.instructions.map((instruction, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-sm text-foreground/90"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clinical-safe" />
                <span>{instruction}</span>
              </li>
            ))}
          </ul>
        )}

        {medicine.warnings && medicine.warnings.length > 0 && (
          <div className="rounded-xl border border-clinical-caution/30 bg-clinical-caution-soft/75 p-3">
            {medicine.warnings.map((warning, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs font-medium text-clinical-caution"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{warning}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-lg text-xs"
              onClick={handleCopy}
            >
              <Clipboard className="h-3.5 w-3.5" />
              Copy
            </Button>
            {onSave && (
              <SaveButton
                onSave={onSave}
                disabled={saveDisabled}
                size="sm"
                variant="ghost"
                label="Save"
                className="h-8 rounded-lg text-xs"
              />
            )}
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-lg text-xs"
          >
            <Link href={guideUrl}>
              <Search className="h-3.5 w-3.5" />
              Medicine Info
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
