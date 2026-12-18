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
      const count = data.summary.drugs_with_interactions;
      if (count > 0) {
        AlertService.warning(
          `Found potential interactions with ${count} of ${data.summary.total_drugs_checked} medications.`
        );
      } else {
        AlertService.success(
          `No known interactions detected across ${data.summary.total_drugs_checked} medications.`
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
    hasInteractions: Boolean(result && result.summary.drugs_with_interactions > 0),
    totalDrugsChecked: result?.summary.total_drugs_checked ?? 0,
    drugsWithInteractions: result?.summary.drugs_with_interactions ?? 0,
  };
}
