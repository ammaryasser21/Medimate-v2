import { aiHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import { delay, SAMPLE_LAB_TESTS } from '@/lib/api/mocks/medical-mocks';
import { executeDeduplicated } from '@/lib/api/request-manager';
import { AppError, normalizeError } from '@/lib/errors/app-error';
import { validateMedicalImageFile } from '@/lib/security/sanitize';
import type { LabTestResult } from '@/lib/types/medical';

export const MedicalTestsService = {
  async analyzeReport(
    file: File,
    signal?: AbortSignal
  ): Promise<{ tests: LabTestResult[]; source: 'live' | 'demo' }> {
    validateMedicalImageFile(file);

    const fileKey = `lab:${file.name}:${file.size}:${file.lastModified}`;

    return executeDeduplicated(
      { key: fileKey, ttlMs: 0, timeoutMs: 30_000 },
      async () => {
        const result = await withDemoFallback(
          async () => {
            try {
              const formData = new FormData();
              formData.append('file', file);

              const response = await aiHttpClient.post(
                '/extract-medical-tests',
                formData,
                {
                  headers: { 'Content-Type': 'multipart/form-data' },
                  signal,
                }
              );

              const payload = response.data?.medical_tests;

              if (Array.isArray(payload)) {
                if (payload.length === 0) {
                  throw new AppError(
                    'No medical test values were detected in this report. Please upload a clearer lab image.',
                    'VALIDATION'
                  );
                }
                return payload as LabTestResult[];
              }

              if (
                payload &&
                typeof payload === 'object' &&
                typeof payload.error === 'string'
              ) {
                throw new AppError(payload.error, 'SERVER_ERROR');
              }

              throw new AppError(
                'Unexpected response format from the medical test analyzer.',
                'SERVER_ERROR'
              );
            } catch (err) {
              throw normalizeError(
                err,
                'Failed to analyze the medical test report. Please try again.'
              );
            }
          },
          async () => {
            await delay(850);
            return SAMPLE_LAB_TESTS;
          }
        );

        return { tests: result.data, source: result.source };
      }
    );
  },
};
