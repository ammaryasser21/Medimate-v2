import { authHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import { createDemoToken, delay, DEMO_USER } from '@/lib/api/mocks/medical-mocks';
import {
  executeDeduplicated,
  invalidateApiCache,
} from '@/lib/api/request-manager';
import { AppError, normalizeError } from '@/lib/errors/app-error';
import {
  readImageFileAsDataUrl,
  validateMedicalImageFile,
} from '@/lib/security/sanitize';
import { tokenStorage } from '@/lib/security/token-storage';
import {
  assertValidObjectId,
  isValidObjectId,
  normalizeUser,
  persistLocalStorageUserId,
  resolveObjectId,
} from '@/lib/security/user-id';
import type { PatientUser } from '@/lib/types/medical';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  gender: 'Male' | 'Female';
}

export interface ProfileUpdatePayload {
  username?: string;
  email?: string;
  bio?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

function isDemoSessionToken(): boolean {
  const token = tokenStorage.get();
  return Boolean(token && token.startsWith('demo.'));
}

function extractUserPayload(
  responseData: unknown
): (Partial<PatientUser> & Record<string, unknown>) | null {
  if (!responseData || typeof responseData !== 'object') return null;
  const record = responseData as Record<string, unknown>;
  const candidate = record.Data ?? record.data ?? record.user;
  if (candidate && typeof candidate === 'object') {
    return candidate as Partial<PatientUser> & Record<string, unknown>;
  }
  return null;
}

function sanitizeProfileUpdatePayload(
  updates: ProfileUpdatePayload
): ProfileUpdatePayload {
  const sanitized: ProfileUpdatePayload = {};

  if (typeof updates.username === 'string') {
    const trimmed = updates.username.trim();
    if (trimmed.length > 0) {
      sanitized.username = trimmed;
    }
  }

  if (typeof updates.email === 'string') {
    const trimmed = updates.email.trim().toLowerCase();
    if (trimmed.length > 0) {
      sanitized.email = trimmed;
    }
  }

  if (typeof updates.bio === 'string') {
    sanitized.bio = updates.bio.trim().slice(0, 500);
  }

  return sanitized;
}

function resolveLiveObjectId(userId?: string | null): string {
  const candidate = isValidObjectId(userId)
    ? userId.trim()
    : resolveObjectId(null);
  return assertValidObjectId(candidate);
}

export const AuthService = {
  async login(
    payload: LoginPayload
  ): Promise<{ token: string; user: PatientUser; source: 'live' | 'demo' }> {
    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.post('/login', {
            email: payload.email.trim().toLowerCase(),
            password: payload.password,
          });
          if (response.data?.Status === 'Success' && response.data?.Data?.token) {
            const loginData = response.data.Data as Record<string, unknown>;
            const token = String(loginData.token);
            const decoded = tokenStorage.decode(token);
            if (!decoded) {
              throw new AppError(
                'Received an invalid authentication token.',
                'UNAUTHORIZED'
              );
            }

            const rawId =
              (isValidObjectId(loginData._id) ? loginData._id.trim() : null) ??
              (isValidObjectId(loginData.id) ? loginData.id.trim() : null) ??
              (isValidObjectId(decoded.userId) ? decoded.userId.trim() : null) ??
              (typeof loginData._id === 'string' ? loginData._id.trim() : null) ??
              (typeof loginData.id === 'string' ? loginData.id.trim() : null) ??
              decoded.userId;

            const partialUser = normalizeUser({
              _id: rawId,
              email: (decoded.email || payload.email.trim()).toLowerCase(),
              Role: decoded.Role as PatientUser['Role'],
            });
            persistLocalStorageUserId(partialUser._id);
            return { token, user: partialUser };
          }
          throw new AppError(
            response.data?.message || 'Invalid email or password.',
            'UNAUTHORIZED'
          );
        } catch (err) {
          throw normalizeError(err, 'Unable to sign in. Please try again.');
        }
      },
      async () => {
        await delay(400);
        const demoUser = normalizeUser({
          ...DEMO_USER,
          email: payload.email.trim() || DEMO_USER.email,
        });
        return {
          token: createDemoToken(demoUser),
          user: demoUser,
        };
      }
    );

    return { ...result.data, source: result.source };
  },

  async loginAsDemoPatient(): Promise<{ token: string; user: PatientUser }> {
    await delay(250);
    const demoUser = normalizeUser({ ...DEMO_USER });
    return {
      token: createDemoToken(demoUser),
      user: demoUser,
    };
  },

  async register(
    payload: RegisterPayload
  ): Promise<{ source: 'live' | 'demo'; user?: PatientUser; token?: string }> {
    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.post('/register', {
            username: payload.username.trim(),
            email: payload.email.trim().toLowerCase(),
            password: payload.password,
            gender: payload.gender,
          });
          const status = response.data?.status || response.data?.Status;
          if (status === 'Success') {
            return {};
          }
          throw new AppError(
            response.data?.message ||
              'Registration failed. Please check your details.',
            'VALIDATION'
          );
        } catch (err) {
          throw normalizeError(err, 'Registration failed. Please try again.');
        }
      },
      async () => {
        await delay(450);
        const demoId = `demo-user-${Date.now()}`;
        const newUser = normalizeUser({
          ...DEMO_USER,
          _id: demoId,
          username: payload.username.trim(),
          email: payload.email.trim().toLowerCase(),
          gender: payload.gender,
          createdAt: new Date().toISOString(),
        });
        return { user: newUser, token: createDemoToken(newUser) };
      }
    );

    return { ...result.data, source: result.source };
  },

  async fetchProfile(
    userId?: string | null,
    options?: { forceRefresh?: boolean }
  ): Promise<PatientUser> {
    if (isDemoSessionToken()) {
      await delay(120);
      const demoId = userId || DEMO_USER._id;
      return normalizeUser({ ...DEMO_USER, _id: demoId });
    }

    const cacheId = isValidObjectId(userId)
      ? userId.trim()
      : resolveObjectId(null) || userId || 'current';

    const result = await executeDeduplicated(
      {
        key: `profile:${cacheId}`,
        ttlMs: 60_000,
        timeoutMs: 10_000,
        forceRefresh: options?.forceRefresh,
      },
      () =>
        withDemoFallback(
          async () => {
            try {
              const validId = resolveLiveObjectId(userId);
              const response = await authHttpClient.get(
                `/users/${encodeURIComponent(validId)}`
              );
              const status = response.data?.Status || response.data?.status;
              const raw = extractUserPayload(response.data);
              if (status === 'Success' && raw && raw._id) {
                const normalized = normalizeUser(raw, { _id: validId });
                persistLocalStorageUserId(normalized._id);
                return normalized;
              }
              throw new AppError(
                'Could not load patient profile.',
                'SERVER_ERROR'
              );
            } catch (err) {
              throw normalizeError(err, 'Failed to load profile.');
            }
          },
          async () => {
            await delay(180);
            const fallbackId = userId || DEMO_USER._id;
            return normalizeUser({
              ...DEMO_USER,
              _id: fallbackId,
            });
          }
        )
    );

    return result.data;
  },

  async updateProfile(
    userId: string | null | undefined,
    updates: ProfileUpdatePayload
  ): Promise<Partial<PatientUser>> {
    const body = sanitizeProfileUpdatePayload(updates);

    if (isDemoSessionToken()) {
      await delay(200);
      invalidateApiCache('profile:');
      return body;
    }

    const result = await withDemoFallback<Partial<PatientUser>>(
      async () => {
        try {
          const validId = resolveLiveObjectId(userId);
          const response = await authHttpClient.patch(
            `/users/${encodeURIComponent(validId)}`,
            body
          );
          const raw = extractUserPayload(response.data);
          const normalized = normalizeUser(
            raw ?? { _id: validId, ...body },
            { _id: validId }
          );
          persistLocalStorageUserId(normalized._id);
          return normalized;
        } catch (err) {
          throw normalizeError(err, 'Failed to update profile.');
        }
      },
      async () => {
        await delay(250);
        return body;
      }
    );

    invalidateApiCache('profile:');
    return result.data;
  },

  async uploadProfileImage(
    userId: string | null | undefined,
    file: File
  ): Promise<Partial<PatientUser>> {
    validateMedicalImageFile(file);

    if (isDemoSessionToken()) {
      const safeDataUrl = await readImageFileAsDataUrl(file);
      await delay(200);
      invalidateApiCache('profile:');
      return { profileImage: safeDataUrl };
    }

    const result = await withDemoFallback<Partial<PatientUser>>(
      async () => {
        try {
          const validId = resolveLiveObjectId(userId);
          const formData = new FormData();
          formData.append('profileImage', file);

          const response = await authHttpClient.put(
            `/users/${encodeURIComponent(validId)}`,
            formData
          );
          const raw = extractUserPayload(response.data);
          if (raw) {
            const normalized = normalizeUser(raw, { _id: validId });
            persistLocalStorageUserId(normalized._id);
            return normalized;
          }
          throw new AppError(
            'Could not update profile photo.',
            'SERVER_ERROR'
          );
        } catch (err) {
          throw normalizeError(err, 'Unable to update profile photo.');
        }
      },
      async () => {
        const safeDataUrl = await readImageFileAsDataUrl(file);
        await delay(250);
        return { profileImage: safeDataUrl };
      }
    );

    invalidateApiCache('profile:');
    return result.data;
  },

  async changePassword(
    userId: string | null | undefined,
    payload: ChangePasswordPayload
  ): Promise<{ message: string }> {
    if (isDemoSessionToken()) {
      await delay(250);
      return { message: 'Password updated successfully.' };
    }

    const result = await withDemoFallback(
      async () => {
        try {
          const validId = resolveLiveObjectId(userId);
          const response = await authHttpClient.put(
            `/users/changepassword/${encodeURIComponent(validId)}`,
            payload
          );
          return {
            message:
              (typeof response.data?.message === 'string' &&
                response.data.message) ||
              'Password updated successfully.',
          };
        } catch (err) {
          throw normalizeError(err, 'Failed to change password.');
        }
      },
      async () => {
        await delay(250);
        return { message: 'Password updated successfully.' };
      }
    );

    return result.data;
  },
};
