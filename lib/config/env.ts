export type ApiModePreference = 'auto' | 'demo' | 'live';

function sanitizeBaseUrl(url: string | undefined, fallback: string): string {
  const candidate = (url || fallback).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    const isLocalHost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol === 'https:') {
      return candidate;
    }
    // Allow plain HTTP only for local development hosts to prevent cleartext transmission in production
    if (parsed.protocol === 'http:' && isLocalHost) {
      return candidate;
    }
  } catch {
    // Fallback to safe default if malformed
  }
  return fallback;
}

export const APP_CONFIG = {
  aiApiUrl: sanitizeBaseUrl(
    process.env.NEXT_PUBLIC_API_URL,
    'http://localhost:5000'
  ),
  authApiUrl: sanitizeBaseUrl(
    process.env.NEXT_PUBLIC_AUTH_API_URL,
    'http://localhost:5001/api'
  ),
  medicineApiUrl: sanitizeBaseUrl(
    process.env.NEXT_PUBLIC_MEDICINE_API_URL,
    'http://localhost:3001/api'
  ),
  defaultApiMode: (
    process.env.NEXT_PUBLIC_API_MODE === 'demo' ||
    process.env.NEXT_PUBLIC_API_MODE === 'live'
      ? process.env.NEXT_PUBLIC_API_MODE
      : 'auto'
  ) as ApiModePreference,
  requestTimeoutMs: 12000,
  aiRequestTimeoutMs: 35000,
  maxUploadBytes: 10 * 1024 * 1024, // 10 MB
} as const;
