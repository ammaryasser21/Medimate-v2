'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LabTestCard } from '@/components/shared/lab-test-card';
import { PrescriptionMedicineCard } from '@/components/shared/prescription-medicine-card';
import { EmptyState, ErrorState } from '@/components/shared/status-views';
import { HistoryListSkeleton } from '@/components/shared/clinical-skeletons';
import { LabVialIcon, RxScanIcon } from '@/components/icons/medical-icons';
import { useDebounce } from '@/hooks/use-debounce';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import type { HistoryItem } from '@/lib/types/history';
import {
  ChevronDown,
  ChevronUp,
  History,
  Search,
  Trash2,
} from 'lucide-react';

interface MedicalHistoryTabProps {
  history: HistoryItem[];
  isLoading: boolean;
  error: string | null;
  onDelete: (id: string) => Promise<void>;
  onRetry: () => Promise<void>;
}

export function MedicalHistoryTab({
  history,
  isLoading,
  error,
  onDelete,
  onRetry,
}: MedicalHistoryTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 220);
  const [filterType, setFilterType] = useState<'all' | 'prescription' | 'medical-test'>('all');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [expandedLabName, setExpandedLabName] = useState<string | null>(null);
  const { isSlow } = useLoadingTimeout({
    isLoading,
    slowThresholdMs: 4000,
    hardLimitMs: 12000,
  });

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return history.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (!q) return true;
      if (item.fileName.toLowerCase().includes(q)) return true;
      if (item.type === 'prescription') {
        return item.results.medicines?.some((m) =>
          m.name.toLowerCase().includes(q)
        );
      }
      return item.results.tests?.some((t) => t.name.toLowerCase().includes(q));
    });
  }, [history, debouncedSearch, filterType]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <h3 className="font-heading text-lg font-semibold">Saved Records</h3>
          <Badge variant="secondary" className="tabular-clinical rounded-full">
            {filtered.length}
          </Badge>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search records or medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9 w-full rounded-full pl-9 sm:w-56 lg:w-60"
            />
          </div>

          <Tabs
            value={filterType}
            onValueChange={(v) =>
              setFilterType(v as 'all' | 'prescription' | 'medical-test')
            }
            className="w-full sm:w-auto"
          >
            <TabsList className="grid h-9 w-full grid-cols-3 rounded-full sm:inline-flex sm:w-auto">
              <TabsTrigger value="all" className="rounded-full px-2 text-xs sm:px-3">
                All
              </TabsTrigger>
              <TabsTrigger value="prescription" className="rounded-full px-2 text-xs sm:px-3">
                Prescriptions
              </TabsTrigger>
              <TabsTrigger value="medical-test" className="rounded-full px-2 text-xs sm:px-3">
                Lab Tests
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {isLoading && <HistoryListSkeleton isSlow={isSlow} />}

      {error && !isLoading && (
        <ErrorState message={error} onRetry={onRetry} />
      )}

      {!isLoading && !error && filtered.length === 0 && (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="No saved records match"
          description={
            searchTerm || filterType !== 'all'
              ? 'Try clearing your search term or switching record filters.'
              : 'Scan a prescription or upload a lab test report and click "Save to Record" to build your health timeline.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild size="sm" className="rounded-full">
                <Link href="/prescription">Scan Prescription</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href="/medical-tests">Analyze Lab Test</Link>
              </Button>
            </div>
          }
        />
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isOpen = expandedItemId === item.id;
            const isRx = item.type === 'prescription';
            const count = isRx
              ? item.results.medicines?.length || 0
              : item.results.tests?.length || 0;

            return (
              <Card
                key={item.id}
                className="clinical-surface overflow-hidden rounded-2xl"
              >
                <div className="flex items-center justify-between gap-2 bg-secondary/45 px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedItemId(isOpen ? null : item.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      {isRx ? <RxScanIcon size={20} /> : <LabVialIcon size={20} />}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-heading text-sm font-semibold text-foreground sm:text-base">
                        {item.fileName}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{format(new Date(item.uploadedAt), 'PPP')}</span>
                        <span>•</span>
                        <span>
                          {count} {isRx ? 'medications' : 'biomarkers'}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setExpandedItemId(isOpen ? null : item.id)}
                      aria-label={isOpen ? 'Collapse record' : 'Expand record'}
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-clinical-critical"
                      onClick={() => onDelete(item.id)}
                      aria-label="Delete saved record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-border/70 p-4 sm:p-5">
                    {isRx ? (
                      <div className="grid gap-4 md:grid-cols-2">
                        {item.results.medicines?.map((med) => (
                          <PrescriptionMedicineCard key={med.id} medicine={med} />
                        ))}
                      </div>
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2">
                        {item.results.tests?.map((test) => {
                          const key = `${item.id}-${test.name}`;
                          return (
                            <LabTestCard
                              key={key}
                              test={test}
                              expanded={expandedLabName === key}
                              onToggleExpand={() =>
                                setExpandedLabName(
                                  expandedLabName === key ? null : key
                                )
                              }
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
