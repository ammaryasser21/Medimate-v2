'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PageHeader } from '@/components/shared/page-header';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { EmptyState, ErrorState } from '@/components/shared/status-views';
import { MedicineCatalogSkeleton } from '@/components/shared/clinical-skeletons';
import { MedicationAutocomplete } from '@/components/shared/medication-autocomplete';
import { CapsuleGuideIcon } from '@/components/icons/medical-icons';
import { MedicineService } from '@/lib/api/services/medicine.service';
import { useAuth } from '@/lib/auth';
import { useDebounce } from '@/hooks/use-debounce';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { AlertService } from '@/lib/alerts';
import { buildSafeInternalUrl } from '@/lib/security/sanitize';
import { copyToClipboardSafe } from '@/lib/utils/clinical';
import { isCanceledError, normalizeError } from '@/lib/errors/app-error';
import type { MedicineGuideItem } from '@/lib/types/medical';
import { cn } from '@/lib/utils';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clipboard,
  Filter,
  Heart,
  MessageSquare,
  Search,
  ShieldAlert,
  Stethoscope,
  Tag,
  X,
} from 'lucide-react';

const ITEMS_PER_PAGE = 6;

export function MedicineGuideWorkspace() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const debouncedSearch = useDebounce(searchInput, 280);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedUses, setSelectedUses] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [medicines, setMedicines] = useState<MedicineGuideItem[]>([]);
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [availableUses, setAvailableUses] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const requestTokenRef = useRef(0);
  const facetsLoadedRef = useRef(false);
  const { user, addToFavorites, removeFromFavorites } = useAuth();

  const { isSlow } = useLoadingTimeout({
    isLoading: loading,
    slowThresholdMs: 4000,
    hardLimitMs: 12000,
    onHardTimeout: () => {
      requestTokenRef.current += 1;
      setLoading(false);
      setError(
        'Loading the medicine directory timed out after 12 seconds. Please retry or switch to Demo Mode.'
      );
    },
  });

  // Sync URL query param if navigated from Prescription or Profile
  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null && q !== searchInput) {
      setSearchInput(q);
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Reset pagination whenever debounced search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    const token = ++requestTokenRef.current;
    let active = true;

    const fetchCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await MedicineService.list({
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          search: debouncedSearch,
          classes: selectedClasses,
          uses: selectedUses,
          includeFacets: !facetsLoadedRef.current,
        });
        if (!active || requestTokenRef.current !== token) return;
        setMedicines(data.medicines || []);
        setTotalPages(Math.max(1, data.totalPages || 1));
        setTotalItems(data.totalItems ?? data.medicines?.length ?? 0);
        if (data.classes?.length) {
          setAvailableClasses(data.classes);
          facetsLoadedRef.current = true;
        }
        if (data.uses?.length) {
          setAvailableUses(data.uses);
        }
      } catch (err) {
        if (!active || requestTokenRef.current !== token || isCanceledError(err)) {
          return;
        }
        const appErr = normalizeError(err, 'Failed to load medicines.');
        setError(appErr.message);
      } finally {
        if (active && requestTokenRef.current === token) setLoading(false);
      }
    };

    fetchCatalog();
    return () => {
      active = false;
    };
  }, [currentPage, debouncedSearch, selectedClasses, selectedUses, reloadNonce]);

  const isFavorite = (id: number) =>
    Boolean(user?.favorites?.some((fav) => fav.id === id));

  const handleToggleFavorite = (medicine: MedicineGuideItem) => {
    if (!user) {
      AlertService.warning(
        'Please sign in (or open Demo Patient Account) to bookmark medicines.'
      );
      return;
    }

    if (isFavorite(medicine.id)) {
      removeFromFavorites(medicine.id);
      AlertService.success(`${medicine.NAME} removed from saved medicines.`);
    } else {
      addToFavorites({
        id: medicine.id,
        name: medicine.NAME,
        category: medicine.CLASS[0] || 'Medication',
        dosage: 'Refer to prescription label',
        usage: medicine.Uses.join(', '),
        sideEffects: medicine.SIDEEFFECT,
        rating: 4.5,
        reviews: 120,
      });
      AlertService.success(`${medicine.NAME} saved to your health profile.`);
    }
  };

  const toggleClass = (value: string) => {
    setSelectedClasses((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
    setCurrentPage(1);
  };

  const toggleUse = (value: string) => {
    setSelectedUses((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSelectedClasses([]);
    setSelectedUses([]);
    setCurrentPage(1);
  };

  const activeFilterCount = selectedClasses.length + selectedUses.length;

  const handleCopy = async (medicine: MedicineGuideItem) => {
    const text = `${medicine.NAME}\nClasses: ${medicine.CLASS.join(', ')}\nUses: ${medicine.Uses.join(', ')}\nSide Effects: ${medicine.SIDEEFFECT.join(', ')}`;
    const ok = await copyToClipboardSafe(text);
    if (ok) AlertService.success(`Copied ${medicine.NAME} reference.`);
  };

  const pageNumbers = (() => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  return (
    <div className="container max-w-6xl py-6 sm:py-8">
      <PageHeader
        eyebrow="Patient Medication Reference"
        title="Medicine Guide"
        description="Search clear, structured information about drug classes, therapeutic uses, and common side effects."
        icon={CapsuleGuideIcon}
        actions={
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-full"
            asChild
          >
            <Link href="/profile?tab=favorites">
              <Heart className="h-4 w-4 text-primary" />
              Saved Medicines
            </Link>
          </Button>
        }
      />

      {/* Search & Filter Bar */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <MedicationAutocomplete
              value={searchInput}
              onChange={setSearchInput}
              onSelect={(s) => setSearchInput(s.name)}
              placeholder="Search by medicine name, medical use, or drug class..."
              inputClassName="h-10 rounded-full bg-card"
              showSearchIcon
              showClearButton
              debounceMs={250}
            />
          </div>

          <Button
            type="button"
            variant={showFilters || activeFilterCount > 0 ? 'default' : 'outline'}
            className="h-10 gap-2 rounded-full px-5"
            onClick={() => setShowFilters((v) => !v)}
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-0.5 h-5 rounded-full bg-white/25 px-1.5 text-xs text-current"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Active Filter Chips */}
        {(activeFilterCount > 0 || debouncedSearch) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedClasses.map((cls) => (
              <Badge
                key={cls}
                variant="secondary"
                className="gap-1 rounded-full px-3 py-1 text-xs"
              >
                {cls}
                <button
                  type="button"
                  onClick={() => toggleClass(cls)}
                  aria-label={`Remove class filter ${cls}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {selectedUses.map((use) => (
              <Badge
                key={use}
                variant="secondary"
                className="gap-1 rounded-full px-3 py-1 text-xs"
              >
                {use}
                <button
                  type="button"
                  onClick={() => toggleUse(use)}
                  aria-label={`Remove use filter ${use}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 rounded-full text-xs text-muted-foreground"
              onClick={clearFilters}
            >
              Reset all
            </Button>
          </div>
        )}

        {/* Filter Panel */}
        {showFilters && (
          <Card className="clinical-surface rounded-2xl p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-sm font-semibold">
                Filter Medicine Directory
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={clearFilters}
              >
                Clear All
              </Button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Tag className="h-3.5 w-3.5 text-primary" />
                  Medicine Classes
                </div>
                <ScrollArea className="h-44 rounded-xl border bg-background/60 p-2">
                  <div className="space-y-1">
                    {availableClasses.map((cls) => {
                      const active = selectedClasses.includes(cls);
                      return (
                        <Button
                          key={cls}
                          type="button"
                          variant={active ? 'default' : 'ghost'}
                          size="sm"
                          className="h-8 w-full justify-start rounded-lg text-xs"
                          onClick={() => toggleClass(cls)}
                        >
                          {active && <Check className="mr-1.5 h-3.5 w-3.5" />}
                          <span className="truncate">{cls}</span>
                        </Button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" />
                  Medical Uses
                </div>
                <ScrollArea className="h-44 rounded-xl border bg-background/60 p-2">
                  <div className="space-y-1">
                    {availableUses.map((use) => {
                      const active = selectedUses.includes(use);
                      return (
                        <Button
                          key={use}
                          type="button"
                          variant={active ? 'default' : 'ghost'}
                          size="sm"
                          className="h-8 w-full justify-start rounded-lg text-xs"
                          onClick={() => toggleUse(use)}
                        >
                          {active && <Check className="mr-1.5 h-3.5 w-3.5" />}
                          <span className="truncate">{use}</span>
                        </Button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Results Area */}
      {error && (
        <ErrorState
          message={error}
          onRetry={() => setReloadNonce((n) => n + 1)}
        />
      )}

      {!error && loading && (
        <MedicineCatalogSkeleton
          isSlow={isSlow}
          onCancel={() => {
            requestTokenRef.current += 1;
            setLoading(false);
          }}
        />
      )}

      {!error && !loading && medicines.length === 0 && (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No medicines matched your search"
          description="Try a shorter drug name or clear one of your active filters."
          action={
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={clearFilters}
            >
              Clear Search & Filters
            </Button>
          }
        />
      )}

      {!error && !loading && medicines.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {medicines.map((medicine) => {
              const expanded = expandedId === medicine.id;
              const fav = isFavorite(medicine.id);
              const askAiUrl = buildSafeInternalUrl('/chatbot', {
                query: `Tell me about ${medicine.NAME}, its proper usage, and safety precautions.`,
              });

              return (
                <Card
                  key={medicine.id}
                  className={cn(
                    'clinical-surface-hover flex flex-col overflow-hidden rounded-2xl',
                    expanded && 'md:col-span-2 lg:col-span-3'
                  )}
                >
                  <div className="border-b border-border/70 bg-primary-soft/55 px-5 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="font-heading text-base font-semibold text-foreground">
                          {medicine.NAME}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {medicine.CLASS.slice(0, expanded ? undefined : 2).map(
                            (cls) => (
                              <Badge
                                key={cls}
                                variant="secondary"
                                className="rounded-full bg-card text-[11px] font-medium text-primary"
                              >
                                {cls}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className={cn(
                            'h-8 w-8 rounded-full',
                            fav
                              ? 'text-clinical-critical'
                              : 'text-muted-foreground hover:text-primary'
                          )}
                          onClick={() => handleToggleFavorite(medicine)}
                          aria-label={
                            fav
                              ? `Remove ${medicine.NAME} from favorites`
                              : `Save ${medicine.NAME} to favorites`
                          }
                        >
                          <Heart className={cn('h-4 w-4', fav && 'fill-current')} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full text-muted-foreground"
                          onClick={() =>
                            setExpandedId(expanded ? null : medicine.id)
                          }
                          aria-expanded={expanded}
                          aria-label={
                            expanded ? 'Collapse medicine card' : 'Expand medicine card'
                          }
                        >
                          {expanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <Stethoscope className="h-3.5 w-3.5 text-primary" />
                          Common Uses
                        </div>
                        <ul className="space-y-1 text-sm text-foreground/90">
                          {(expanded
                            ? medicine.Uses
                            : medicine.Uses.slice(0, 2)
                          ).map((use, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                              <span>{use}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <ShieldAlert className="h-3.5 w-3.5 text-clinical-caution" />
                          Side Effects
                        </div>
                        {expanded ? (
                          <div className="flex flex-wrap gap-1.5">
                            {medicine.SIDEEFFECT.map((effect) => (
                              <span
                                key={effect}
                                className="rounded-full border border-clinical-caution/25 bg-clinical-caution-soft/70 px-2.5 py-0.5 text-xs text-clinical-caution"
                              >
                                {effect}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {medicine.SIDEEFFECT.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg text-xs"
                        onClick={() => handleCopy(medicine)}
                      >
                        <Clipboard className="h-3.5 w-3.5" />
                        Copy
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg text-xs"
                      >
                        <Link href={askAiUrl}>
                          <MessageSquare className="h-3.5 w-3.5 text-primary" />
                          Ask Doctor AI
                        </Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex flex-col items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    setExpandedId(null);
                  }}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {pageNumbers.map((page) => (
                  <Button
                    key={page}
                    type="button"
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="icon"
                    className="h-9 w-9 rounded-full text-xs"
                    onClick={() => {
                      setCurrentPage(page);
                      setExpandedId(null);
                    }}
                  >
                    {page}
                  </Button>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    setExpandedId(null);
                  }}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <p className="tabular-clinical text-xs text-muted-foreground">
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of{' '}
                {totalItems} medications
              </p>
            </div>
          )}
        </>
      )}

      <MedicalDisclaimer className="mt-8" />
    </div>
  );
}
