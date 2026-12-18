import { medicineHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import {
  delay,
  MOCK_MEDICINE_CATALOG,
  queryMockMedicineCatalog,
} from '@/lib/api/mocks/medical-mocks';
import { executeDeduplicated } from '@/lib/api/request-manager';
import { normalizeError } from '@/lib/errors/app-error';
import { sanitizeTextInput } from '@/lib/security/sanitize';
import type { MedicineCatalogResponse } from '@/lib/types/medical';

export interface MedicineQuery {
  page: number;
  limit: number;
  search: string;
  classes: string[];
  uses: string[];
  includeFacets?: boolean;
}

export interface MedicineSuggestion {
  id: number;
  name: string;
  primaryClass: string;
}

export const MedicineService = {
  async list(
    query: MedicineQuery
  ): Promise<{ data: MedicineCatalogResponse; source: 'live' | 'demo' }> {
    const cleanSearch = sanitizeTextInput(query.search, 120);
    const sortedClasses = [...query.classes].sort();
    const sortedUses = [...query.uses].sort();
    const includeFacets = query.includeFacets ?? true;

    const cacheKey = `medicines:list:${query.page}:${query.limit}:${cleanSearch.toLowerCase()}:${sortedClasses.join('|')}:${sortedUses.join('|')}:${includeFacets}`;

    return executeDeduplicated(
      { key: cacheKey, ttlMs: 60_000, timeoutMs: 12_000 },
      () =>
        withDemoFallback(
          async () => {
            try {
              const params = new URLSearchParams({
                page: String(query.page),
                limit: String(query.limit),
                search: cleanSearch,
                classes: sortedClasses.join(','),
                uses: sortedUses.join(','),
                includeFacets: String(includeFacets),
              });
              const response =
                await medicineHttpClient.get<MedicineCatalogResponse>(
                  `/medicines?${params.toString()}`
                );
              return response.data;
            } catch (err) {
              throw normalizeError(
                err,
                'Unable to load the medicine directory right now.'
              );
            }
          },
          async () => {
            await delay(280);
            return queryMockMedicineCatalog({
              page: query.page,
              limit: query.limit,
              search: cleanSearch,
              classes: sortedClasses,
              uses: sortedUses,
            });
          }
        )
    );
  },

  /**
   * Lightweight autocomplete query — fetches only minimal { id, name, primaryClass }
   * items to prevent overfetching while the patient types.
   */
  async autocomplete(
    rawQuery: string,
    limit = 6
  ): Promise<MedicineSuggestion[]> {
    const q = sanitizeTextInput(rawQuery, 80);
    if (q.length < 2) return [];

    const cacheKey = `medicines:ac:${q.toLowerCase()}:${limit}`;

    const result = await executeDeduplicated(
      { key: cacheKey, ttlMs: 60_000, timeoutMs: 6_000 },
      () =>
        withDemoFallback(
          async () => {
            try {
              const params = new URLSearchParams({
                q,
                limit: String(limit),
                fields: 'id,NAME,CLASS',
              });
              const response = await medicineHttpClient.get<{
                suggestions?: MedicineSuggestion[];
                medicines?: Array<{ id: number; NAME: string; CLASS?: string[] }>;
              }>(`/medicines/autocomplete?${params.toString()}`);

              if (Array.isArray(response.data?.suggestions)) {
                return response.data.suggestions;
              }
              if (Array.isArray(response.data?.medicines)) {
                return response.data.medicines.slice(0, limit).map((m) => ({
                  id: m.id,
                  name: m.NAME,
                  primaryClass: m.CLASS?.[0] || 'Medication',
                }));
              }
              return [];
            } catch (err) {
              throw normalizeError(err, 'Autocomplete lookup failed.');
            }
          },
          async () => {
            await delay(120);
            const lower = q.toLowerCase();
            return MOCK_MEDICINE_CATALOG.filter(
              (m) =>
                m.NAME.toLowerCase().includes(lower) ||
                m.CLASS.some((c) => c.toLowerCase().includes(lower))
            )
              .slice(0, limit)
              .map((m) => ({
                id: m.id,
                name: m.NAME,
                primaryClass: m.CLASS[0] || 'Medication',
              }));
          }
        )
    );

    return result.data;
  },
};
