import { useState, useCallback, useEffect } from 'react';
import type {
  HistoryItem,
  SaveMedicalTestRequest,
  SavePrescriptionRequest,
} from '@/lib/types/history';
import { HistoryService } from '@/lib/api/services/history.service';
import { AlertService } from '@/lib/alerts';
import { useAuth } from '@/lib/auth';
import { normalizeError } from '@/lib/errors/app-error';

interface UseHistoryOptions {
  /**
   * Set true only on views that render history (e.g. Profile).
   * Write-only pages (/prescription, /medical-tests) leave this false to prevent overfetching GET /history.
   */
  autoLoad?: boolean;
}

export function useHistory(options: UseHistoryOptions = {}) {
  const { autoLoad = false } = options;
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated, getUserId } = useAuth();

  const loadHistory = useCallback(
    async (forceRefresh = false) => {
      if (!isAuthenticated) {
        setHistory([]);
        return;
      }

      const userId = getUserId();
      if (!userId) return;

      setIsLoading(true);
      setError(null);
      try {
        const { items } = await HistoryService.getAll({ forceRefresh });
        setHistory(items);
      } catch (err) {
        const appErr = normalizeError(err, 'Failed to load medical history.');
        setError(appErr.message);
      } finally {
        setIsLoading(false);
      }
    },
    [isAuthenticated, getUserId]
  );

  useEffect(() => {
    if (autoLoad) {
      loadHistory();
    }
  }, [autoLoad, loadHistory]);

  const savePrescription = useCallback(
    async (request: Omit<SavePrescriptionRequest, 'userId'>) => {
      const userId = getUserId();
      if (!isAuthenticated || !userId || !user?.email) {
        AlertService.warning(
          'Please sign in to save prescriptions to your health record.'
        );
        return false;
      }

      setIsLoading(true);
      setError(null);
      try {
        const { item } = await HistoryService.savePrescription({
          ...request,
          userId,
        });
        setHistory((prev) => [item, ...prev]);
        AlertService.success('Prescription saved to your medical history.');
        return true;
      } catch (err) {
        const appErr = normalizeError(err, 'Failed to save prescription.');
        setError(appErr.message);
        AlertService.error(appErr.message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [isAuthenticated, getUserId, user?.email]
  );

  const saveMedicalTest = useCallback(
    async (request: Omit<SaveMedicalTestRequest, 'userId'>) => {
      const userId = getUserId();
      if (!isAuthenticated || !userId || !user?.email) {
        AlertService.warning(
          'Please sign in to save lab reports to your health record.'
        );
        return false;
      }

      setIsLoading(true);
      setError(null);
      try {
        const { item } = await HistoryService.saveMedicalTest({
          ...request,
          userId,
        });
        setHistory((prev) => [item, ...prev]);
        AlertService.success('Medical test report saved to your history.');
        return true;
      } catch (err) {
        const appErr = normalizeError(err, 'Failed to save medical test.');
        setError(appErr.message);
        AlertService.error(appErr.message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [isAuthenticated, getUserId, user?.email]
  );

  const deleteHistoryItem = useCallback(
    async (id: string) => {
      if (!isAuthenticated) {
        AlertService.warning('Please sign in to manage your history.');
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        await HistoryService.remove(id);
        setHistory((prev) => prev.filter((item) => item.id !== id));
        AlertService.success('Record removed from your medical history.');
      } catch (err) {
        const appErr = normalizeError(err, 'Failed to delete record.');
        setError(appErr.message);
        AlertService.error(appErr.message);
      } finally {
        setIsLoading(false);
      }
    },
    [isAuthenticated]
  );

  const getPrescriptionHistory = useCallback(
    () => history.filter((item) => item.type === 'prescription'),
    [history]
  );

  const getMedicalTestHistory = useCallback(
    () => history.filter((item) => item.type === 'medical-test'),
    [history]
  );

  return {
    history,
    isLoading,
    error,
    savePrescription,
    saveMedicalTest,
    deleteHistoryItem,
    loadHistory,
    getPrescriptionHistory,
    getMedicalTestHistory,
  };
}
