import { AppError } from '@/lib/errors/app-error';

export type ApiModePreference = 'auto' | 'demo' | 'live';
export type ServiceName = 'ai' | 'auth' | 'medicine';

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function parseSafeBaseUrl(
  rawUrl: string | undefined,
  devFallback?: string
): string | null {
  const value = rawUrl?.trim();
  const candidate = value || devFallback || '';
  if (!candidate) return null;

  const normalized = candidate.replace(/\/+$/, '');
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:') {
      return normalized;
    }
    if (!IS_PRODUCTION && parsed.protocol === 'http:') {
      return normalized;
    }
    return null;
  } catch {
    return null;
  }
}

const aiApiUrl = parseSafeBaseUrl(
  process.env.NEXT_PUBLIC_API_URL,
  process.env.NODE_ENV !== 'production' ? 'http://localhost:5000' : undefined
);

const authApiUrl = parseSafeBaseUrl(
  process.env.NEXT_PUBLIC_AUTH_API_URL,
  process.env.NODE_ENV !== 'production' ? 'http://localhost:5001/api' : undefined
);

const medicineApiUrl = parseSafeBaseUrl(
  process.env.NEXT_PUBLIC_MEDICINE_API_URL,
  process.env.NODE_ENV !== 'production' ? 'http://localhost:3001/api' : undefined
);

const hasAnyConfiguredApi = Boolean(aiApiUrl || authApiUrl || medicineApiUrl);

function resolveDefaultApiMode(): ApiModePreference {
  const explicit = process.env.NEXT_PUBLIC_API_MODE?.trim().toLowerCase();
  if (explicit === 'demo' || explicit === 'live' || explicit === 'auto') {
    return explicit;
  }
  // In production when no API origins are configured yet, serve labelled sample data
  // rather than failing or posting to localhost.
  if (IS_PRODUCTION && !hasAnyConfiguredApi) {
    return 'demo';
  }
  return 'live';
}

export const APP_CONFIG = {
  isProduction: IS_PRODUCTION,
  aiApiUrl,
  authApiUrl,
  medicineApiUrl,
  defaultApiMode: resolveDefaultApiMode(),
  requestTimeoutMs: 12000,
  aiRequestTimeoutMs: 35000,
  maxUploadBytes: 10 * 1024 * 1024, // 10 MB
} as const;

const SERVICE_ENV_MAP: Record<
  ServiceName,
  { url: string | null; envVar: string; label: string }
> = {
  ai: {
    url: APP_CONFIG.aiApiUrl,
    envVar: 'NEXT_PUBLIC_API_URL',
    label: 'Clinical AI',
  },
  auth: {
    url: APP_CONFIG.authApiUrl,
    envVar: 'NEXT_PUBLIC_AUTH_API_URL',
    label: 'Account and history',
  },
  medicine: {
    url: APP_CONFIG.medicineApiUrl,
    envVar: 'NEXT_PUBLIC_MEDICINE_API_URL',
    label: 'Medicine guide',
  },
};

/**
 * Resolves a service base URL at request time (never at module import).
 * Throws a clear AppError if missing or non-HTTPS in production.
 */
export function resolveServiceBaseUrl(service: ServiceName): string {
  const entry = SERVICE_ENV_MAP[service];
  if (!entry.url) {
    throw new AppError(
      `${entry.label} service is not configured (${entry.envVar} is missing).`,
      'SERVER_ERROR',
      { recoverable: false }
    );
  }

  if (IS_PRODUCTION) {
    let parsed: URL;
    try {
      parsed = new URL(entry.url);
    } catch {
      throw new AppError(
        `${entry.label} service URL is invalid.`,
        'SERVER_ERROR',
        { recoverable: false }
      );
    }
    if (parsed.protocol !== 'https:') {
      throw new AppError(
        `Refused to connect to non-HTTPS ${entry.label} endpoint in production.`,
        'SERVER_ERROR',
        { recoverable: false }
      );
    }
  }

  return entry.url;
}
