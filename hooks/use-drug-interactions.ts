import { useState, useCallback, useRef } from 'react';
import type {
  DrugInteractionRequest,
  DrugInteractionResponse,
} from '@/lib/types/drug-interaction';
import { DrugInteractionService } from '@/lib/api/services/drug-interaction.service';
import { AlertService } from '@/lib/alerts';
import { normalizeError } from '@/lib/errors/app-error';

export function useDrugInteractions() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DrugInteractionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [primaryDrug, setPrimaryDrug] = useState('');
  const [relatedDrugs, setRelatedDrugs] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const checkInteractions = useCallback(async (request: DrugInteractionRequest) => {
    const validationErrors = DrugInteractionService.validate(request);
    if (validationErrors.length > 0) {
      const msg = validationErrors.join(' ');
      setError(msg);
      AlertService.warning(msg);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    setPrimaryDrug(request.primary_drug);
    setRelatedDrugs(request.related_drugs);

    try {
      const { data } = await DrugInteractionService.check(
        request,
        controller.signal
      );
      setResult(data);
      const interactionsCount = data.interactions.filter(
        (item) => item.has_interactions
      ).length;
      const screenedCount =
        (data.primary_drug?.trim() ? 1 : 0) + data.interactions.length;
      const medLabel =
        screenedCount === 1 ? 'medication screened' : 'medications screened';
      if (interactionsCount > 0) {
        const interactionLabel =
          interactionsCount === 1 ? 'interaction' : 'interactions';
        AlertService.warning(
          `Found ${interactionsCount} potential ${interactionLabel} across ${screenedCount} ${medLabel}.`
        );
      } else {
        AlertService.success(
          `No interactions found across ${screenedCount} ${medLabel}.`
        );
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'CanceledError') return;
      const appErr = normalizeError(err, 'Failed to check drug interactions.');
      setError(appErr.message);
      setResult(null);
      AlertService.error(appErr.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    abortRef.current?.abort();
    setResult(null);
    setError(null);
  }, []);

  const addRelatedDrug = useCallback((drug: string) => {
    const trimmed = drug.trim();
    if (!trimmed) return;
    setRelatedDrugs((prev) => {
      if (prev.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return [...prev, trimmed];
    });
  }, []);

  const removeRelatedDrug = useCallback((index: number) => {
    setRelatedDrugs((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  return {
    isLoading,
    result,
    error,
    primaryDrug,
    relatedDrugs,
    checkInteractions,
    clearResults,
    addRelatedDrug,
    removeRelatedDrug,
    updatePrimaryDrug: setPrimaryDrug,
    setRelatedDrugs,
    hasInteractions: Boolean(
      result && result.interactions.some((item) => item.has_interactions)
    ),
    totalDrugsChecked: result
      ? (result.primary_drug?.trim() ? 1 : 0) + result.interactions.length
      : 0,
    drugsWithInteractions: result
      ? result.interactions.filter((item) => item.has_interactions).length
      : 0,
  };
}
