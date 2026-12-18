import { aiHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import {
  delay,
  SAMPLE_EXTRACTED_PRESCRIPTION,
} from '@/lib/api/mocks/medical-mocks';
import { executeDeduplicated } from '@/lib/api/request-manager';
import { AppError, normalizeError } from '@/lib/errors/app-error';
import { validateMedicalImageFile } from '@/lib/security/sanitize';
import type { ExtractedMedicine } from '@/lib/types/medical';

export const PrescriptionService = {
  async analyzePrescription(
    file: File,
    signal?: AbortSignal
  ): Promise<{ medicines: ExtractedMedicine[]; source: 'live' | 'demo' }> {
    validateMedicalImageFile(file);

    const fileKey = `rx:${file.name}:${file.size}:${file.lastModified}`;

    return executeDeduplicated(
      { key: fileKey, ttlMs: 0, timeoutMs: 30_000 },
      async () => {
        const result = await withDemoFallback(
          async () => {
            try {
              const formData = new FormData();
              formData.append('file', file);

              const response = await aiHttpClient.post(
                '/extract-prescriptions',
                formData,
                {
                  headers: { 'Content-Type': 'multipart/form-data' },
                  signal,
                }
              );

              const payload = response.data?.prescriptions;

              if (Array.isArray(payload)) {
                if (payload.length === 0) {
                  throw new AppError(
                    'No medications were detected in this image. Please try a clearer, well-lit photo.',
                    'VALIDATION'
                  );
                }
                return payload as ExtractedMedicine[];
              }

              if (
                payload &&
                typeof payload === 'object' &&
                typeof payload.error === 'string'
              ) {
                throw new AppError(payload.error, 'SERVER_ERROR');
              }

              throw new AppError(
                'Unexpected response format from the prescription analyzer.',
                'SERVER_ERROR'
              );
            } catch (err) {
              throw normalizeError(
                err,
                'Failed to analyze the prescription image. Please try again.'
              );
            }
          },
          async () => {
            await delay(850);
            return SAMPLE_EXTRACTED_PRESCRIPTION;
          }
        );

        return { medicines: result.data, source: result.source };
      }
    );
  },
};
