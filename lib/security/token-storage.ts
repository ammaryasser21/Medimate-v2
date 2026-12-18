import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'medimate_session_token';
const LEGACY_TOKEN_KEY = 'auth-token';

export interface DecodedAuthToken {
  userId: string;
  email: string;
  Role?: string;
  iat?: number;
  exp: number;
}

let memoryToken: string | null = null;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Purges any legacy auth token previously persisted to localStorage.
 * Must run on app boot so localStorage never retains credentials.
 */
export function purgeLegacyLocalStorageTokens(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(LEGACY_TOKEN_KEY);
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore restricted storage access
  }
}

/**
 * Tab-scoped session token storage (in-memory + sessionStorage only).
 * Never reads from or writes to localStorage.
 */
export const tokenStorage = {
  get(): string | null {
    if (memoryToken) return memoryToken;
    if (!isBrowser()) return null;
    try {
      const stored = window.sessionStorage.getItem(TOKEN_KEY);
      if (stored) {
        memoryToken = stored;
      }
      return stored;
    } catch {
      return null;
    }
  },

  set(token: string): void {
    memoryToken = token;
    if (!isBrowser()) return;
    try {
      window.sessionStorage.setItem(TOKEN_KEY, token);
      // Ensure localStorage never holds a stale token
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(LEGACY_TOKEN_KEY);
    } catch {
      // Fall back to in-memory token if sessionStorage is unavailable
    }
  },

  clear(): void {
    memoryToken = null;
    if (!isBrowser()) return;
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(LEGACY_TOKEN_KEY);
    } catch {
      // Ignore storage errors on clear
    }
  },

  decode(token: string): DecodedAuthToken | null {
    try {
      if (token.startsWith('demo.')) {
        const [, payload] = token.split('.');
        if (!payload) return null;
        return JSON.parse(atob(payload)) as DecodedAuthToken;
      }
      return jwtDecode<DecodedAuthToken>(token);
    } catch {
      return null;
    }
  },

  isExpired(token: string): boolean {
    const decoded = this.decode(token);
    if (!decoded || typeof decoded.exp !== 'number') {
      return true;
    }
    return decoded.exp * 1000 <= Date.now();
  },
};
