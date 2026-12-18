import axios, { type AxiosInstance } from 'axios';
import { APP_CONFIG } from '@/lib/config/env';
import { tokenStorage } from '@/lib/security/token-storage';

type UnauthorizedHandler = () => void;
let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorizedCallback = handler;
}

export function createHttpClient(
  baseURL: string,
  timeout: number = APP_CONFIG.requestTimeoutMs
): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(
    (config) => {
      const token = tokenStorage.get();
      // Never transmit client-only demo tokens to a real backend
      if (token && !token.startsWith('demo.') && !tokenStorage.isExpired(token)) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401) {
        tokenStorage.clear();
        onUnauthorizedCallback?.();
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const aiHttpClient = createHttpClient(
  APP_CONFIG.aiApiUrl,
  APP_CONFIG.aiRequestTimeoutMs
);
export const authHttpClient = createHttpClient(
  APP_CONFIG.authApiUrl,
  APP_CONFIG.requestTimeoutMs
);
export const medicineHttpClient = createHttpClient(
  APP_CONFIG.medicineApiUrl,
  APP_CONFIG.requestTimeoutMs
);
