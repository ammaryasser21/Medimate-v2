import { AppError } from '@/lib/errors/app-error';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const inFlightRequests = new Map<string, Promise<unknown>>();
const responseCache = new Map<string, CacheEntry<unknown>>();

export interface DedupeCacheOptions {
  /** Cache key uniquely identifying the request (e.g. "GET:/medicines?page=1") */
  key: string;
  /** Time-to-live in milliseconds (0 disables caching and only deduplicates in-flight calls) */
  ttlMs?: number;
  /** Hard time limit in milliseconds before rejecting with TIMEOUT */
  timeoutMs?: number;
  /** Skip cached response and force a fresh call */
  forceRefresh?: boolean;
}

/**
 * Wraps any promise with a deterministic time limit so UI loaders never hang indefinitely.
 */
export async function withHardTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  onTimeout?: () => void
): Promise<T> {
  if (timeoutMs <= 0) return promise;

  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      onTimeout?.();
      reject(
        new AppError(
          `Request timed out after ${Math.round(timeoutMs / 1000)}s. Please try again or switch to Demo Mode.`,
          'TIMEOUT',
          { recoverable: true }
        )
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

/**
 * Prevents duplicate identical API calls:
 * 1. Returns a valid TTL-cached response if still fresh.
 * 2. Shares an already in-flight Promise if another caller requested the exact same key.
 * 3. Enforces a hard timeout limit on the execution.
 */
export async function executeDeduplicated<T>(
  options: DedupeCacheOptions,
  fetcher: () => Promise<T>
): Promise<T> {
  const { key, ttlMs = 0, timeoutMs = 15000, forceRefresh = false } = options;

  if (!forceRefresh && ttlMs > 0) {
    const cached = responseCache.get(key) as CacheEntry<T> | undefined;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    if (cached) {
      responseCache.delete(key);
    }
  }

  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }

  const task = withHardTimeout(fetcher(), timeoutMs)
    .then((result) => {
      if (ttlMs > 0) {
        responseCache.set(key, {
          data: result,
          expiresAt: Date.now() + ttlMs,
        });
      }
      return result;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, task);
  return task;
}

/**
 * Invalidates cached entries matching a prefix (or all entries if omitted).
 */
export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  responseCache.forEach((_, key) => {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  });
}

export function getInFlightCount(): number {
  return inFlightRequests.size;
}
