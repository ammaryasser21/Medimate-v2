import { aiHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import {
  delay,
  evaluateMockDrugInteractions,
} from '@/lib/api/mocks/medical-mocks';
import { executeDeduplicated } from '@/lib/api/request-manager';
import { normalizeError } from '@/lib/errors/app-error';
import { sanitizeTextInput } from '@/lib/security/sanitize';
import type {
  DrugInteractionRequest,
  DrugInteractionResponse,
} from '@/lib/types/drug-interaction';

export const DrugInteractionService = {
  validate(request: DrugInteractionRequest): string[] {
    const errors: string[] = [];
    if (!request.primary_drug?.trim()) {
      errors.push('Primary medication is required.');
    }
    if (!request.related_drugs || request.related_drugs.length === 0) {
      errors.push('Add at least one additional medication to check.');
    }
    return errors;
  },

  async check(
    request: DrugInteractionRequest,
    signal?: AbortSignal
  ): Promise<{ data: DrugInteractionResponse; source: 'live' | 'demo' }> {
    const cleanRequest: DrugInteractionRequest = {
      primary_drug: sanitizeTextInput(request.primary_drug, 120),
      related_drugs: Array.from(
        new Set(
          request.related_drugs
            .map((d) => sanitizeTextInput(d, 120))
            .filter(Boolean)
        )
      ),
    };

    const dedupeKey = `interactions:${cleanRequest.primary_drug.toLowerCase()}:${[
      ...cleanRequest.related_drugs,
    ]
      .map((d) => d.toLowerCase())
      .sort()
      .join('|')}`;

    return executeDeduplicated(
      { key: dedupeKey, ttlMs: 45_000, timeoutMs: 15_000 },
      () =>
        withDemoFallback(
          async () => {
            try {
              const response = await aiHttpClient.post<DrugInteractionResponse>(
                '/drug-interactions',
                cleanRequest,
                { signal }
              );
              return response.data;
            } catch (err) {
              throw normalizeError(
                err,
                'Failed to check drug interactions. Please try again.'
              );
            }
          },
          async () => {
            await delay(550);
            return evaluateMockDrugInteractions(cleanRequest);
          }
        )
    );
  },
};
