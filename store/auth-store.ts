import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthService, type LoginPayload, type RegisterPayload } from '@/lib/api/services/auth.service';
import { HistoryService } from '@/lib/api/services/history.service';
import { registerUnauthorizedHandler } from '@/lib/api/http-client';
import { invalidateApiCache } from '@/lib/api/request-manager';
import { tokenStorage } from '@/lib/security/token-storage';
import { normalizeError } from '@/lib/errors/app-error';
import type { FavoriteMedicine, PatientUser } from '@/lib/types/medical';

export type User = PatientUser;

interface AuthState {
  user: PatientUser | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isDemoSession: boolean;
  initializeAuth: () => Promise<void>;
  login: (credentials: LoginPayload) => Promise<void>;
  loginDemo: () => Promise<void>;
  register: (userData: RegisterPayload) => Promise<{ autoLoggedIn: boolean }>;
  logout: () => void;
  fetchUserProfile: (userId: string) => Promise<void>;
  updateUser: (userData: Partial<PatientUser>) => Promise<void>;
  addToFavorites: (medicine: FavoriteMedicine) => void;
  removeFromFavorites: (medicineId: number) => void;
  getUserId: () => string | null;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      error: null,
      isAuthenticated: false,
      isDemoSession: false,

      getUserId: () => {
        const currentUser = get().user;
        if (!currentUser) return null;
        return currentUser.id || currentUser._id || null;
      },

      clearError: () => set({ error: null }),

      initializeAuth: async () => {
        const storedToken = tokenStorage.get();
        if (!storedToken) {
          if (get().isAuthenticated) {
            set({ isAuthenticated: false, user: null, isDemoSession: false });
          }
          return;
        }

        if (tokenStorage.isExpired(storedToken)) {
          tokenStorage.clear();
          set({
            user: null,
            isAuthenticated: false,
            isDemoSession: false,
            error: 'Your session expired. Please sign in again.',
          });
          return;
        }

        const decoded = tokenStorage.decode(storedToken);
        if (!decoded?.userId) {
          tokenStorage.clear();
          set({ user: null, isAuthenticated: false, isDemoSession: false });
          return;
        }

        const isDemo = storedToken.startsWith('demo.');
        set({ isAuthenticated: true, isDemoSession: isDemo });

        const currentUser = get().user;
        if (!currentUser || currentUser.id !== decoded.userId) {
          try {
            const profile = await AuthService.fetchProfile(decoded.userId);
            set({ user: profile });
          } catch {
            if (!isDemo) {
              tokenStorage.clear();
              set({
                user: null,
                isAuthenticated: false,
                isDemoSession: false,
              });
            }
          }
        }
      },

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { token, user, source } = await AuthService.login(credentials);
          tokenStorage.set(token, Boolean(credentials.rememberMe));
          set({
            user,
            isAuthenticated: true,
            isDemoSession: source === 'demo',
            isLoading: false,
            error: null,
          });

          if (source === 'live' && user.id) {
            // Parallelize independent post-login profile fetch and medical history warm-up
            await Promise.allSettled([
              get().fetchUserProfile(user.id),
              HistoryService.getAll(),
            ]);
          }
        } catch (err) {
          const appErr = normalizeError(err, 'Unable to sign in.');
          set({
            error: appErr.message,
            isLoading: false,
            isAuthenticated: false,
            user: null,
            isDemoSession: false,
          });
          throw appErr;
        }
      },

      loginDemo: async () => {
        set({ isLoading: true, error: null });
        try {
          const { token, user } = await AuthService.loginAsDemoPatient();
          tokenStorage.set(token, true);
          set({
            user,
            isAuthenticated: true,
            isDemoSession: true,
            isLoading: false,
            error: null,
          });
        } catch (err) {
          const appErr = normalizeError(err, 'Failed to launch demo account.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const result = await AuthService.register(userData);
          if (result.source === 'demo' && result.token && result.user) {
            tokenStorage.set(result.token, true);
            set({
              user: result.user,
              isAuthenticated: true,
              isDemoSession: true,
              isLoading: false,
            });
            return { autoLoggedIn: true };
          }
          set({ isLoading: false });
          return { autoLoggedIn: false };
        } catch (err) {
          const appErr = normalizeError(err, 'Registration failed.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      logout: () => {
        tokenStorage.clear();
        invalidateApiCache();
        set({
          user: null,
          isAuthenticated: false,
          isDemoSession: false,
          error: null,
        });
      },

      fetchUserProfile: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
          const profile = await AuthService.fetchProfile(userId);
          set((state) => ({
            user: {
              ...profile,
              favorites: profile.favorites ?? state.user?.favorites ?? [],
            },
            isLoading: false,
          }));
        } catch (err) {
          const appErr = normalizeError(err, 'Failed to load profile.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      updateUser: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const updated = await AuthService.updateProfile(userData);
          set((state) => ({
            user: state.user ? { ...state.user, ...updated } : null,
            isLoading: false,
          }));
        } catch (err) {
          const appErr = normalizeError(err, 'Profile update failed.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      addToFavorites: (medicine) => {
        set((state) => {
          if (!state.user) return state;
          const favorites = state.user.favorites || [];
          if (favorites.some((fav) => fav.id === medicine.id)) return state;
          return {
            user: {
              ...state.user,
              favorites: [...favorites, medicine],
            },
          };
        });
      },

      removeFromFavorites: (medicineId) => {
        set((state) => {
          if (!state.user) return state;
          const favorites = state.user.favorites || [];
          return {
            user: {
              ...state.user,
              favorites: favorites.filter((m) => m.id !== medicineId),
            },
          };
        });
      },
    }),
    {
      name: 'medimate-user-profile',
      // Only persist non-sensitive display profile & demo flag; never persist raw tokens or transient error/loading states
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isDemoSession: state.isDemoSession,
      }),
    }
  )
);

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});

export default useAuthStore;
