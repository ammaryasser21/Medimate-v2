'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { PageHeader } from '@/components/shared/page-header';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { ErrorState } from '@/components/shared/status-views';
import { InteractionResultsSkeleton } from '@/components/shared/clinical-skeletons';
import { MedicationAutocomplete } from '@/components/shared/medication-autocomplete';
import { MoleculeShieldIcon } from '@/components/icons/medical-icons';
import { useApiMode } from '@/lib/api/api-mode';
import { evaluateMockDrugInteractions } from '@/lib/api/mocks/medical-mocks';
import { useDrugInteractions } from '@/hooks/use-drug-interactions';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { drugInteractionSchema } from '@/lib/validations';
import type { DrugInteraction } from '@/lib/types/drug-interaction';
import { AlertService } from '@/lib/alerts';
import { cn } from '@/lib/utils';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Pill,
  Plus,
  Search,
  X,
} from 'lucide-react';

type FormValues = z.infer<typeof drugInteractionSchema>;

const SAMPLE_DRUGS = [
  'Simvastatin',
  'Clarithromycin',
  'Warfarin',
  'Aspirin',
  'Metformin',
  'Lisinopril',
  'Amlodipine',
  'Omeprazole',
  'Ibuprofen',
  'Acetaminophen',
];

const INITIAL_SAMPLE_RESULT = evaluateMockDrugInteractions({
  primary_drug: 'Simvastatin',
  related_drugs: ['Clarithromycin', 'Warfarin', 'Metformin'],
});

function InteractionResultCard({
  interaction,
}: {
  interaction: DrugInteraction;
}) {
  const hasRisk = interaction.has_interactions;

  return (
    <Card
      className={cn(
        'overflow-hidden rounded-2xl border transition-colors',
        hasRisk
          ? 'border-clinical-critical/35 bg-clinical-critical-soft/55'
          : 'border-clinical-safe/30 bg-clinical-safe-soft/55'
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-xl bg-card',
                hasRisk ? 'text-clinical-critical' : 'text-clinical-safe'
              )}
            >
              <Pill className="h-4 w-4" />
            </div>
            <CardTitle className="font-heading text-base font-semibold">
              {interaction.drug}
            </CardTitle>
          </div>
          <Badge
            className={cn(
              'gap-1 rounded-full border text-[13px]',
              hasRisk
                ? 'border-clinical-critical/30 bg-card text-clinical-critical hover:bg-card'
                : 'border-clinical-safe/30 bg-card text-clinical-safe hover:bg-card'
            )}
          >
            {hasRisk ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5" />
                Interaction Flagged
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                No Known Interaction
              </>
            )}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        {hasRisk ? (
          <ul className="space-y-2">
            {interaction.interactions.map((note, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl bg-card p-3 text-[14px] leading-relaxed text-foreground/90"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clinical-critical" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-foreground/85">
            {interaction.message ||
              'No clinically significant interactions found in reference data.'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function DrugInteractionWorkspace() {
  const usingDemo = useApiMode(
    (s) =>
      s.preference === 'demo' || (s.preference === 'auto' && !s.backendReachable)
  );
  const [relatedInput, setRelatedInput] = useState('');
  const [sampleDismissed, setSampleDismissed] = useState(false);

  const {
    isLoading,
    result,
    error,
    relatedDrugs,
    checkInteractions,
    clearResults,
    addRelatedDrug,
    removeRelatedDrug,
  } = useDrugInteractions();

  const { isSlow } = useLoadingTimeout({
    isLoading,
    slowThresholdMs: 4000,
    hardLimitMs: 15000,
    onHardTimeout: () => {
      clearResults();
      AlertService.error(
        'Interaction check timed out after 15 seconds. Please try again.'
      );
    },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(drugInteractionSchema),
    defaultValues: { primaryDrug: '' },
  });

  useEffect(() => {
    if (result) setSampleDismissed(true);
  }, [result]);

  const activeResult =
    result || (usingDemo && !sampleDismissed ? INITIAL_SAMPLE_RESULT : null);

  const screenedCount = activeResult
    ? (activeResult.primary_drug?.trim() ? 1 : 0) + activeResult.interactions.length
    : 0;
  const interactionsFoundCount = activeResult
    ? activeResult.interactions.filter((item) => item.has_interactions).length
    : 0;

  const primaryWatch = form.watch('primaryDrug');

  const handleAddDrug = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addRelatedDrug(trimmed);
    setRelatedInput('');
  };

  const handleSubmit = async (values: FormValues) => {
    if (relatedDrugs.length === 0) {
      AlertService.warning(
        'Please add at least one companion medication to check.'
      );
      return;
    }
    await checkInteractions({
      primary_drug: values.primaryDrug.trim(),
      related_drugs: relatedDrugs,
    });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Drug Interaction Checker"
        description="Compare your primary prescription against other medications you take to identify potential clinical interactions."
        icon={MoleculeShieldIcon}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card className="clinical-surface rounded-2xl">
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Enter Your Medications
              </CardTitle>
              <CardDescription className="text-[14px]">
                Start with your primary medicine, then add any others you take.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-5"
                >
                  <FormField
                    control={form.control}
                    name="primaryDrug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="primary-drug-input">
                          Primary Medication *
                        </FormLabel>
                        <FormControl>
                          <MedicationAutocomplete
                            id="primary-drug-input"
                            value={field.value}
                            onChange={field.onChange}
                            onSelect={(s) =>
                              field.onChange(s.name.split(' ')[0])
                            }
                            placeholder="Type to search, e.g. Simvastatin"
                            inputClassName="h-10 rounded-xl"
                            showClearButton
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-3">
                    <Label htmlFor="related-drug-input">
                      Other Medications to Check *
                    </Label>
                    <div className="flex gap-2">
                      <MedicationAutocomplete
                        id="related-drug-input"
                        value={relatedInput}
                        onChange={setRelatedInput}
                        onSelect={(s) => handleAddDrug(s.name.split(' ')[0])}
                        onEnterKey={() => handleAddDrug(relatedInput)}
                        placeholder="Type to search, e.g. Clarithromycin"
                        inputClassName="h-10 rounded-xl"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 shrink-0 rounded-xl"
                        onClick={() => handleAddDrug(relatedInput)}
                        disabled={!relatedInput.trim()}
                        aria-label="Add medication"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {relatedDrugs.length > 0 && (
                      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-secondary/40 p-3">
                        {relatedDrugs.map((drug, idx) => (
                          <Badge
                            key={`${drug}-${idx}`}
                            variant="secondary"
                            className="gap-1.5 rounded-full bg-card px-3 py-1 text-[13px] font-medium"
                          >
                            <span>{drug}</span>
                            <button
                              type="button"
                              onClick={() => removeRelatedDrug(idx)}
                              className="rounded-full p-0.5 text-muted-foreground hover:text-clinical-critical"
                              aria-label={`Remove ${drug}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      <p className="text-[13px] font-medium text-muted-foreground">
                        Quick-add common medications:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SAMPLE_DRUGS.map((drug) => (
                          <Button
                            key={drug}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full px-3 text-[13px]"
                            onClick={() => handleAddDrug(drug)}
                          >
                            + {drug}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full gap-2 rounded-xl"
                    disabled={
                      isLoading ||
                      !primaryWatch?.trim() ||
                      relatedDrugs.length === 0
                    }
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking Safety Profile...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        Check Interactions
                      </>
                    )}
                  </Button>
                </form>
              </Form>

              {error && <ErrorState message={error} onClear={clearResults} />}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-7">
          {isLoading ? (
            <InteractionResultsSkeleton isSlow={isSlow} onCancel={clearResults} />
          ) : activeResult ? (
            <>
              <Card className="clinical-surface rounded-2xl">
                <CardHeader className="pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 font-heading text-lg">
                      <Activity className="h-5 w-5 text-primary" />
                      Safety Screening Summary
                    </CardTitle>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => {
                        setSampleDismissed(true);
                        clearResults();
                      }}
                    >
                      Clear Results
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-primary/20 bg-primary-soft/60 p-4 text-center">
                      <div className="tabular-clinical font-heading text-3xl font-bold text-primary">
                        {screenedCount}
                      </div>
                      <div className="mt-0.5 text-[13px] font-medium text-primary">
                        {screenedCount === 1
                          ? 'Medication Screened'
                          : 'Medications Screened'}
                      </div>
                    </div>
                    <div
                      className={cn(
                        'rounded-2xl border p-4 text-center',
                        interactionsFoundCount > 0
                          ? 'border-clinical-critical/30 bg-clinical-critical-soft'
                          : 'border-clinical-safe/30 bg-clinical-safe-soft'
                      )}
                    >
                      <div
                        className={cn(
                          'tabular-clinical font-heading text-3xl font-bold',
                          interactionsFoundCount > 0
                            ? 'text-clinical-critical'
                            : 'text-clinical-safe'
                        )}
                      >
                        {interactionsFoundCount}
                      </div>
                      <div
                        className={cn(
                          'mt-0.5 text-[13px] font-medium',
                          interactionsFoundCount > 0
                            ? 'text-clinical-critical'
                            : 'text-clinical-safe'
                        )}
                      >
                        {interactionsFoundCount === 1
                          ? 'Interaction Found'
                          : 'Interactions Found'}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center gap-2 text-[14px]">
                    <span className="text-muted-foreground">
                      Primary Medication:
                    </span>
                    <Badge variant="secondary" className="rounded-full px-3 text-[13px]">
                      {activeResult.primary_drug}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3.5">
                {activeResult.interactions.length > 0 ? (
                  activeResult.interactions.map((item, idx) => (
                    <InteractionResultCard
                      key={`${item.drug}-${idx}`}
                      interaction={item}
                    />
                  ))
                ) : (
                  <Card className="rounded-2xl border border-clinical-safe/30 bg-clinical-safe-soft/55 p-5">
                    <div className="flex items-center gap-2.5 text-[14px] font-medium text-clinical-safe">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>No interactions found</span>
                    </div>
                  </Card>
                )}
              </div>
            </>
          ) : (
            <p className="py-10 text-[15px] text-muted-foreground">
              Enter your primary medication and companion medicines on the left
              to screen for known interactions.
            </p>
          )}
        </div>
      </div>

      <MedicalDisclaimer className="mt-8" />
    </div>
  );
}
