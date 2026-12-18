import { AppError } from '@/lib/errors/app-error';
import { tokenStorage } from '@/lib/security/token-storage';
import type { PatientUser, UserRole } from '@/lib/types/medical';

export const MONGODB_OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
export const USER_ID_STORAGE_KEY = 'userId';
export const USER_PROFILE_STORAGE_KEY = 'medimate-user-profile';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function isValidObjectId(value: unknown): value is string {
  return typeof value === 'string' && MONGODB_OBJECT_ID_REGEX.test(value.trim());
}

export function assertValidObjectId(value: unknown): string {
  if (!isValidObjectId(value)) {
    throw new AppError(
      'Invalid or missing user ID. Please sign in again.',
      'VALIDATION'
    );
  }
  return value.trim();
}

function readPersistedProfileUserId(): string | null {
  if (!isBrowser()) return null;

  try {
    const persistedRaw = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (!persistedRaw) return null;

    const parsed = JSON.parse(persistedRaw) as {
      state?: { user?: { _id?: unknown; id?: unknown } | null };
    };
    const storedUser = parsed?.state?.user;
    if (typeof storedUser?._id === 'string' && storedUser._id.trim()) {
      return storedUser._id.trim();
    }
    // Migrate legacy persisted user entries that stored `id`
    if (typeof storedUser?.id === 'string' && storedUser.id.trim()) {
      return storedUser.id.trim();
    }
  } catch {
    // Ignore restricted or malformed storage
  }

  return null;
}

export function readLocalStorageUserId(): string | null {
  if (!isBrowser()) return null;

  try {
    const directId = window.localStorage.getItem(USER_ID_STORAGE_KEY)?.trim();
    if (directId) {
      return directId;
    }
  } catch {
    // Ignore restricted storage access
  }

  return readPersistedProfileUserId();
}

export function persistLocalStorageUserId(userId: string | null | undefined): void {
  if (!isBrowser()) return;
  if (!isValidObjectId(userId)) return;

  try {
    window.localStorage.setItem(USER_ID_STORAGE_KEY, userId.trim());
  } catch {
    // Ignore restricted storage access
  }
}

export function clearLocalStorageUserId(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(USER_ID_STORAGE_KEY);
  } catch {
    // Ignore restricted storage access
  }
}

export function readDecodedTokenUserId(): string | null {
  const token = tokenStorage.get();
  if (!token) return null;

  const decoded = tokenStorage.decode(token) as
    | (Record<string, unknown> & { userId?: unknown; _id?: unknown; id?: unknown })
    | null;
  if (!decoded) return null;

  const candidate = decoded.userId ?? decoded._id ?? decoded.id;
  return typeof candidate === 'string' && candidate.trim()
    ? candidate.trim()
    : null;
}

/**
 * Resolves a strict 24-character hex MongoDB ObjectId in fallback order:
 * user?._id || localStorage userId || decoded JWT payload.userId
 */
export function resolveObjectId(
  user?: Partial<PatientUser> | null
): string | null {
  const candidates: Array<unknown> = [
    user?._id,
    readLocalStorageUserId(),
    readPersistedProfileUserId(),
    readDecodedTokenUserId(),
  ];

  for (const candidate of candidates) {
    if (isValidObjectId(candidate)) {
      return candidate.trim();
    }
  }

  return null;
}

/**
 * Resolves the user ID in fallback order:
 * user?._id || localStorage userId || decoded JWT payload.userId
 * Prefers a valid 24-char ObjectId if any source provides one, while still
 * supporting non-ObjectId IDs in local demo sessions.
 */
export function resolveUserId(
  user?: Partial<PatientUser> | null
): string | null {
  const validObjectId = resolveObjectId(user);
  if (validObjectId) return validObjectId;

  const candidates: Array<unknown> = [
    user?._id,
    readLocalStorageUserId(),
    readPersistedProfileUserId(),
    readDecodedTokenUserId(),
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

function normalizeRole(value: unknown, fallback?: UserRole): UserRole | undefined {
  if (value === 'User' || value === 'Admin') {
    return value;
  }
  return fallback;
}

/**
 * Normalizes any user object from API responses or localStorage to match the
 * backend Mongoose User model, storing the identifier exclusively in `_id`.
 */
export function normalizeUser(
  raw: Partial<PatientUser> & Record<string, unknown>,
  existing?: Partial<PatientUser> | null
): PatientUser {
  const rawObjectId =
    (isValidObjectId(raw._id) ? raw._id.trim() : null) ??
    (isValidObjectId(raw.id) ? raw.id.trim() : null);

  const existingObjectId =
    existing && isValidObjectId(existing._id) ? existing._id.trim() : null;

  const rawFallbackId =
    (typeof raw._id === 'string' && raw._id.trim() ? raw._id.trim() : null) ??
    (typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null);

  const normalizedId =
    rawObjectId ??
    existingObjectId ??
    rawFallbackId ??
    resolveUserId(existing) ??
    '';

  const mergedRecord: Record<string, unknown> = {
    ...(existing ?? {}),
    ...raw,
  };
  // Ensure user ID is stored strictly on `_id` (never a duplicate `id` field)
  delete mergedRecord.id;
  delete mergedRecord.phone;
  delete mergedRecord.password;

  const emailValue =
    (typeof raw.email === 'string' && raw.email.trim()) || existing?.email || '';

  const normalized: PatientUser = {
    ...(mergedRecord as Partial<PatientUser>),
    _id: normalizedId,
    email: emailValue.toLowerCase(),
    username:
      typeof raw.username === 'string'
        ? raw.username.trim()
        : existing?.username,
    bio:
      typeof raw.bio === 'string'
        ? raw.bio
        : existing?.bio ?? '',
    profileImage:
      typeof raw.profileImage === 'string'
        ? raw.profileImage
        : existing?.profileImage ?? '',
    Role: normalizeRole(raw.Role, existing?.Role),
    favorites:
      (Array.isArray(raw.favorites) ? raw.favorites : undefined) ??
      existing?.favorites,
  };

  return normalized;
}
