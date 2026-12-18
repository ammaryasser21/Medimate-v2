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

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Centralized, SSR-safe token storage.
 * Uses sessionStorage by default to limit token persistence exposure,
 * or localStorage only when the patient explicitly opts into "Remember me".
 */
export const tokenStorage = {
  get(): string | null {
    if (!isBrowser()) return null;
    try {
      return (
        window.sessionStorage.getItem(TOKEN_KEY) ||
        window.localStorage.getItem(TOKEN_KEY) ||
        window.localStorage.getItem(LEGACY_TOKEN_KEY)
      );
    } catch {
      return null;
    }
  },

  set(token: string, rememberMe = false): void {
    if (!isBrowser()) return;
    try {
      this.clear();
      if (rememberMe) {
        window.localStorage.setItem(TOKEN_KEY, token);
      } else {
        window.sessionStorage.setItem(TOKEN_KEY, token);
      }
    } catch {
      // Storage quota or private-mode restriction
    }
  },

  clear(): void {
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
        const parsed = JSON.parse(atob(payload)) as DecodedAuthToken;
        return parsed;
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
