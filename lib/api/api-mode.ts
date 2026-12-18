import { create } from 'zustand';
import { APP_CONFIG, type ApiModePreference } from '@/lib/config/env';
import { isNetworkUnavailableError } from '@/lib/errors/app-error';
import { invalidateApiCache } from '@/lib/api/request-manager';

interface ApiModeState {
  preference: ApiModePreference;
  backendReachable: boolean;
  lastFallbackAt: number | null;
  setPreference: (pref: ApiModePreference) => void;
  markOfflineFallback: () => void;
  markBackendOnline: () => void;
  isUsingDemo: () => boolean;
}

export const useApiMode = create<ApiModeState>((set, get) => ({
  preference: APP_CONFIG.defaultApiMode,
  backendReachable: true,
  lastFallbackAt: null,

  setPreference: (preference) => {
    invalidateApiCache();
    set({
      preference,
      backendReachable: preference === 'demo' ? false : true,
    });
  },

  markOfflineFallback: () =>
    set({
      backendReachable: false,
      lastFallbackAt: Date.now(),
    }),

  markBackendOnline: () =>
    set({
      backendReachable: true,
    }),

  isUsingDemo: () => {
    const { preference, backendReachable } = get();
    if (preference === 'demo') return true;
    if (preference === 'live') return false;
    return !backendReachable;
  },
}));

/**
 * Executes a live API call with optional smart fallback to realistic mock data
 * when the local backend is offline and the app is in `auto` or `demo` mode.
 */
export async function withDemoFallback<T>(
  liveCall: () => Promise<T>,
  mockCall: () => Promise<T>
): Promise<{ data: T; source: 'live' | 'demo' }> {
  const { preference, markOfflineFallback, markBackendOnline } =
    useApiMode.getState();

  if (preference === 'demo') {
    const data = await mockCall();
    return { data, source: 'demo' };
  }

  try {
    const data = await liveCall();
    markBackendOnline();
    return { data, source: 'live' };
  } catch (error) {
    if (preference === 'auto' && isNetworkUnavailableError(error)) {
      markOfflineFallback();
      const data = await mockCall();
      return { data, source: 'demo' };
    }
    throw error;
  }
}
