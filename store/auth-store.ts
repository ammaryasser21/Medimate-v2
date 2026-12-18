import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AuthService,
  type ChangePasswordPayload,
  type LoginPayload,
  type ProfileUpdatePayload,
  type RegisterPayload,
} from '@/lib/api/services/auth.service';
import { HistoryService } from '@/lib/api/services/history.service';
import { registerUnauthorizedHandler } from '@/lib/api/http-client';
import { invalidateApiCache } from '@/lib/api/request-manager';
import {
  purgeLegacyLocalStorageTokens,
  tokenStorage,
} from '@/lib/security/token-storage';
import {
  assertValidObjectId,
  clearLocalStorageUserId,
  isValidObjectId,
  normalizeUser,
  persistLocalStorageUserId,
  resolveObjectId,
  resolveUserId,
  USER_PROFILE_STORAGE_KEY,
} from '@/lib/security/user-id';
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
  register: (userData: RegisterPayload) => Promise<{ autoLoggedIn: boolean }>;
  logout: () => void;
  fetchUserProfile: (userId?: string) => Promise<void>;
  updateUser: (userData: ProfileUpdatePayload) => Promise<void>;
  uploadProfileImage: (file: File) => Promise<void>;
  changePassword: (payload: ChangePasswordPayload) => Promise<{ message: string }>;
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

      getUserId: () => resolveUserId(get().user),

      clearError: () => set({ error: null }),

      initializeAuth: async () => {
        // Always purge any legacy localStorage tokens on boot
        purgeLegacyLocalStorageTokens();

        const storedToken = tokenStorage.get();
        if (!storedToken) {
          if (get().isAuthenticated) {
            clearLocalStorageUserId();
            set({ isAuthenticated: false, user: null, isDemoSession: false });
          }
          return;
        }

        if (tokenStorage.isExpired(storedToken)) {
          tokenStorage.clear();
          clearLocalStorageUserId();
          set({
            user: null,
            isAuthenticated: false,
            isDemoSession: false,
            error: 'Your session expired. Please sign in again.',
          });
          return;
        }

        const decoded = tokenStorage.decode(storedToken);
        const decodedUserId = decoded?.userId;
        const isDemo = storedToken.startsWith('demo.');
        const existingUser = get().user;
        const normalizedExisting = existingUser
          ? normalizeUser(existingUser as unknown as Record<string, unknown>)
          : null;

        const targetId = isDemo
          ? resolveUserId(normalizedExisting) || decodedUserId || null
          : resolveObjectId(normalizedExisting) ||
            (isValidObjectId(decodedUserId) ? decodedUserId.trim() : null);

        if (!targetId || (!isDemo && !isValidObjectId(targetId))) {
          tokenStorage.clear();
          clearLocalStorageUserId();
          set({ user: null, isAuthenticated: false, isDemoSession: false });
          return;
        }

        if (!isDemo) {
          persistLocalStorageUserId(targetId);
        }

        set({
          isAuthenticated: true,
          isDemoSession: isDemo,
          user: normalizedExisting,
        });

        if (!normalizedExisting || normalizedExisting._id !== targetId) {
          try {
            const profile = await AuthService.fetchProfile(targetId);
            const normalizedProfile = normalizeUser(
              profile as unknown as Record<string, unknown>,
              normalizedExisting
            );
            if (!isDemo) {
              persistLocalStorageUserId(normalizedProfile._id);
            }
            set({ user: normalizedProfile });
          } catch {
            if (!isDemo) {
              tokenStorage.clear();
              clearLocalStorageUserId();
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
          const normalizedUser = normalizeUser(
            user as unknown as Record<string, unknown>
          );
          tokenStorage.set(token);

          if (source === 'live') {
            persistLocalStorageUserId(normalizedUser._id);
          } else {
            clearLocalStorageUserId();
          }

          set({
            user: normalizedUser,
            isAuthenticated: true,
            isDemoSession: source === 'demo',
            isLoading: false,
            error: null,
          });

          if (source === 'live' && isValidObjectId(normalizedUser._id)) {
            await Promise.allSettled([
              get().fetchUserProfile(normalizedUser._id),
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

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const result = await AuthService.register(userData);
          if (result.source === 'demo' && result.token && result.user) {
            const normalizedUser = normalizeUser(
              result.user as unknown as Record<string, unknown>
            );
            tokenStorage.set(result.token);
            clearLocalStorageUserId();
            set({
              user: normalizedUser,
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
        clearLocalStorageUserId();
        invalidateApiCache();
        set({
          user: null,
          isAuthenticated: false,
          isDemoSession: false,
          error: null,
        });
      },

      fetchUserProfile: async (userId?: string) => {
        set({ isLoading: true, error: null });
        try {
          const isDemo = get().isDemoSession;
          const targetId = isDemo
            ? userId || get().getUserId()
            : isValidObjectId(userId)
              ? userId.trim()
              : resolveObjectId(get().user);

          if (!isDemo) {
            assertValidObjectId(targetId);
          }

          const profile = await AuthService.fetchProfile(targetId);
          set((state) => {
            const normalized = normalizeUser(
              profile as unknown as Record<string, unknown>,
              state.user
            );
            if (!isDemo) {
              persistLocalStorageUserId(normalized._id);
            }
            return {
              user: {
                ...normalized,
                favorites: normalized.favorites ?? state.user?.favorites ?? [],
              },
              isLoading: false,
            };
          });
        } catch (err) {
          const appErr = normalizeError(err, 'Failed to load profile.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      updateUser: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const isDemo = get().isDemoSession;
          const targetId = isDemo
            ? get().getUserId()
            : resolveObjectId(get().user);

          if (!isDemo) {
            assertValidObjectId(targetId);
          }

          const updated = await AuthService.updateProfile(targetId, userData);
          set((state) => {
            if (!state.user) return { user: null, isLoading: false };
            const merged = normalizeUser(
              updated as unknown as Record<string, unknown>,
              state.user
            );
            if (!isDemo) {
              persistLocalStorageUserId(merged._id);
            }
            return {
              user: merged,
              isLoading: false,
            };
          });
        } catch (err) {
          const appErr = normalizeError(err, 'Profile update failed.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      uploadProfileImage: async (file: File) => {
        set({ isLoading: true, error: null });
        try {
          const isDemo = get().isDemoSession;
          const targetId = isDemo
            ? get().getUserId()
            : resolveObjectId(get().user);

          if (!isDemo) {
            assertValidObjectId(targetId);
          }

          const updated = await AuthService.uploadProfileImage(targetId, file);
          set((state) => {
            if (!state.user) return { user: null, isLoading: false };
            const merged = normalizeUser(
              updated as unknown as Record<string, unknown>,
              state.user
            );
            if (!isDemo) {
              persistLocalStorageUserId(merged._id);
            }
            return {
              user: merged,
              isLoading: false,
            };
          });
        } catch (err) {
          const appErr = normalizeError(err, 'Unable to update profile photo.');
          set({ error: appErr.message, isLoading: false });
          throw appErr;
        }
      },

      changePassword: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const isDemo = get().isDemoSession;
          const targetId = isDemo
            ? get().getUserId()
            : resolveObjectId(get().user);

          if (!isDemo) {
            assertValidObjectId(targetId);
          }

          const result = await AuthService.changePassword(targetId, payload);
          set({ isLoading: false });
          return result;
        } catch (err) {
          const appErr = normalizeError(err, 'Failed to change password.');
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
      name: USER_PROFILE_STORAGE_KEY,
      partialize: (state) => ({
        user: state.user
          ? normalizeUser(state.user as unknown as Record<string, unknown>)
          : null,
        isAuthenticated: state.isAuthenticated,
        isDemoSession: state.isDemoSession,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<AuthState> | undefined;
        const normalizedUser = persisted?.user
          ? normalizeUser(
              persisted.user as unknown as Record<string, unknown>
            )
          : null;
        return {
          ...currentState,
          ...persisted,
          user: normalizedUser,
        };
      },
    }
  )
);

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});

export default useAuthStore;
