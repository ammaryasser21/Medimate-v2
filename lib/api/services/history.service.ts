import { authHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import { delay, demoHistoryStorage } from '@/lib/api/mocks/medical-mocks';
import {
  executeDeduplicated,
  invalidateApiCache,
} from '@/lib/api/request-manager';
import { normalizeError } from '@/lib/errors/app-error';
import { sanitizeFileName } from '@/lib/security/sanitize';
import type {
  HistoryItem,
  SaveMedicalTestRequest,
  SavePrescriptionRequest,
} from '@/lib/types/history';

export const HistoryService = {
  async getAll(options?: {
    forceRefresh?: boolean;
  }): Promise<{ items: HistoryItem[]; source: 'live' | 'demo' }> {
    const result = await executeDeduplicated(
      {
        key: 'history:all',
        ttlMs: 30_000,
        timeoutMs: 12_000,
        forceRefresh: options?.forceRefresh,
      },
      () =>
        withDemoFallback(
          async () => {
            try {
              const response = await authHttpClient.get('/history');
              return (response.data?.data || []) as HistoryItem[];
            } catch (err) {
              throw normalizeError(err, 'Failed to load medical history.');
            }
          },
          async () => {
            await delay(250);
            return demoHistoryStorage.load();
          }
        )
    );
    return { items: result.data, source: result.source };
  },

  async savePrescription(
    request: SavePrescriptionRequest
  ): Promise<{ item: HistoryItem; source: 'live' | 'demo' }> {
    const safeRequest: SavePrescriptionRequest = {
      ...request,
      fileName: sanitizeFileName(request.fileName, 'prescription'),
    };

    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.post(
            '/history/prescription',
            safeRequest
          );
          return response.data.data as HistoryItem;
        } catch (err) {
          throw normalizeError(err, 'Failed to save prescription.');
        }
      },
      async () => {
        await delay(260);
        const newItem: HistoryItem = {
          id: `demo-rx-${Date.now()}`,
          type: 'prescription',
          fileName: safeRequest.fileName,
          uploadedAt: new Date().toISOString(),
          results: safeRequest.results,
        };
        const current = demoHistoryStorage.load();
        demoHistoryStorage.save([newItem, ...current]);
        return newItem;
      }
    );

    invalidateApiCache('history:');
    return { item: result.data, source: result.source };
  },

  async saveMedicalTest(
    request: SaveMedicalTestRequest
  ): Promise<{ item: HistoryItem; source: 'live' | 'demo' }> {
    const safeRequest: SaveMedicalTestRequest = {
      ...request,
      fileName: sanitizeFileName(request.fileName, 'medical_test'),
    };

    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.post(
            '/history/medical-test',
            safeRequest
          );
          return response.data.data as HistoryItem;
        } catch (err) {
          throw normalizeError(err, 'Failed to save medical test.');
        }
      },
      async () => {
        await delay(260);
        const newItem: HistoryItem = {
          id: `demo-lab-${Date.now()}`,
          type: 'medical-test',
          fileName: safeRequest.fileName,
          uploadedAt: new Date().toISOString(),
          results: safeRequest.results,
        };
        const current = demoHistoryStorage.load();
        demoHistoryStorage.save([newItem, ...current]);
        return newItem;
      }
    );

    invalidateApiCache('history:');
    return { item: result.data, source: result.source };
  },

  async remove(id: string): Promise<void> {
    await withDemoFallback(
      async () => {
        try {
          await authHttpClient.delete(`/history/${encodeURIComponent(id)}`);
        } catch (err) {
          throw normalizeError(err, 'Failed to delete history record.');
        }
      },
      async () => {
        await delay(180);
        const current = demoHistoryStorage.load();
        demoHistoryStorage.save(current.filter((item) => item.id !== id));
      }
    );
    invalidateApiCache('history:');
  },
};
