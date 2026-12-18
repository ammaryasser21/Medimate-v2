import axios, { type AxiosInstance } from 'axios';
import {
  APP_CONFIG,
  resolveServiceBaseUrl,
  type ServiceName,
} from '@/lib/config/env';
import { AppError } from '@/lib/errors/app-error';
import { tokenStorage } from '@/lib/security/token-storage';
import {
  clearLocalStorageUserId,
  USER_PROFILE_STORAGE_KEY,
} from '@/lib/security/user-id';

type UnauthorizedHandler = () => void;
let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorizedCallback = handler;
}

function handleUnauthorizedResponse(): void {
  tokenStorage.clear();
  clearLocalStorageUserId();
  onUnauthorizedCallback?.();

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(USER_PROFILE_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    const { pathname } = window.location;
    if (pathname !== '/login' && pathname !== '/register') {
      window.location.assign('/login');
    }
  }
}

function assertHttpsInProduction(resolvedUrl: string): void {
  if (!APP_CONFIG.isProduction) return;

  let parsed: URL;
  try {
    parsed = new URL(resolvedUrl);
  } catch {
    throw new AppError('Invalid API request URL.', 'SERVER_ERROR', {
      recoverable: false,
    });
  }

  if (parsed.protocol !== 'https:') {
    throw new AppError(
      'Blocked an insecure non-HTTPS API request in production.',
      'SERVER_ERROR',
      { recoverable: false }
    );
  }
}

export function createHttpClient(
  service: ServiceName,
  options?: { timeout?: number; withCredentials?: boolean }
): AxiosInstance {
  const client = axios.create({
    timeout: options?.timeout ?? APP_CONFIG.requestTimeoutMs,
    withCredentials: options?.withCredentials ?? false,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(
    (config) => {
      // Resolve base URL lazily at request time so missing env vars never break marketing routes
      const baseURL = resolveServiceBaseUrl(service);
      const rawPath = config.url ?? '';
      const fullUrl = /^https?:\/\//i.test(rawPath)
        ? rawPath
        : `${baseURL}${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;

      assertHttpsInProduction(fullUrl);
      config.baseURL = baseURL;

      const token = tokenStorage.get();
      if (token && !token.startsWith('demo.') && !tokenStorage.isExpired(token)) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Let the browser set multipart/form-data with boundary automatically for FormData payloads
      if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        if (typeof config.headers?.delete === 'function') {
          config.headers.delete('Content-Type');
        } else if (config.headers) {
          delete (config.headers as Record<string, unknown>)['Content-Type'];
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401) {
        handleUnauthorizedResponse();
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const aiHttpClient = createHttpClient('ai', {
  timeout: APP_CONFIG.aiRequestTimeoutMs,
});

export const authHttpClient = createHttpClient('auth', {
  timeout: APP_CONFIG.requestTimeoutMs,
  withCredentials: true,
});

export const medicineHttpClient = createHttpClient('medicine', {
  timeout: APP_CONFIG.requestTimeoutMs,
});
