import { authHttpClient } from '@/lib/api/http-client';
import { withDemoFallback } from '@/lib/api/api-mode';
import { createDemoToken, delay, DEMO_USER } from '@/lib/api/mocks/medical-mocks';
import {
  executeDeduplicated,
  invalidateApiCache,
} from '@/lib/api/request-manager';
import { AppError, normalizeError } from '@/lib/errors/app-error';
import { tokenStorage } from '@/lib/security/token-storage';
import type { PatientUser } from '@/lib/types/medical';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  gender: 'Male' | 'Female';
}

export const AuthService = {
  async login(
    payload: LoginPayload
  ): Promise<{ token: string; user: PatientUser; source: 'live' | 'demo' }> {
    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.post('/login', {
            email: payload.email.trim(),
            password: payload.password,
          });
          if (response.data?.Status === 'Success' && response.data?.Data?.token) {
            const token = String(response.data.Data.token);
            const decoded = tokenStorage.decode(token);
            if (!decoded) {
              throw new AppError(
                'Received an invalid authentication token.',
                'UNAUTHORIZED'
              );
            }
            const partialUser: PatientUser = {
              id: decoded.userId,
              _id: decoded.userId,
              email: decoded.email || payload.email,
              Role: decoded.Role,
            };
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
        const demoUser: PatientUser = {
          ...DEMO_USER,
          email: payload.email.trim() || DEMO_USER.email,
        };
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
    return {
      token: createDemoToken(DEMO_USER),
      user: { ...DEMO_USER },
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
            email: payload.email.trim(),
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
        const newUser: PatientUser = {
          ...DEMO_USER,
          id: `demo-user-${Date.now()}`,
          _id: `demo-user-${Date.now()}`,
          username: payload.username.trim(),
          email: payload.email.trim(),
          gender: payload.gender,
          createdAt: new Date().toISOString(),
        };
        return { user: newUser, token: createDemoToken(newUser) };
      }
    );

    return { ...result.data, source: result.source };
  },

  async fetchProfile(
    userId: string,
    options?: { forceRefresh?: boolean }
  ): Promise<PatientUser> {
    const result = await executeDeduplicated(
      {
        key: `profile:${userId}`,
        ttlMs: 60_000,
        timeoutMs: 10_000,
        forceRefresh: options?.forceRefresh,
      },
      () =>
        withDemoFallback(
          async () => {
            try {
              const response = await authHttpClient.get(
                `/users/${encodeURIComponent(userId)}`
              );
              if (
                response.data?.Status === 'Success' &&
                response.data?.Data?._id
              ) {
                const raw = response.data.Data;
                return {
                  ...raw,
                  id: raw._id,
                  _id: raw._id,
                } as PatientUser;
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
            return { ...DEMO_USER, id: userId, _id: userId };
          }
        )
    );

    return result.data;
  },

  async updateProfile(
    updates: Partial<PatientUser>
  ): Promise<Partial<PatientUser>> {
    const result = await withDemoFallback(
      async () => {
        try {
          const response = await authHttpClient.put('/users/profile', updates);
          return (response.data?.user || updates) as Partial<PatientUser>;
        } catch (err) {
          throw normalizeError(err, 'Failed to update profile.');
        }
      },
      async () => {
        await delay(250);
        return updates;
      }
    );

    invalidateApiCache('profile:');
    return result.data;
  },
};
