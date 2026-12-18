import { APP_CONFIG } from '@/lib/config/env';
import { AppError } from '@/lib/errors/app-error';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const SAFE_DATA_IMAGE_PATTERN =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/;

/**
 * Validates an uploaded image file against MIME type and size restrictions.
 * Explicitly disallows SVG uploads to prevent embedded script XSS.
 */
export function validateMedicalImageFile(file: File): void {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new AppError(
      'Unsupported file format. Please upload a JPG, PNG, or WebP image.',
      'UPLOAD_INVALID'
    );
  }

  if (file.size === 0) {
    throw new AppError('The selected image appears to be empty.', 'UPLOAD_INVALID');
  }

  if (file.size > APP_CONFIG.maxUploadBytes) {
    const maxMb = Math.round(APP_CONFIG.maxUploadBytes / (1024 * 1024));
    throw new AppError(
      `Image exceeds the ${maxMb}MB size limit. Please choose a smaller file.`,
      'UPLOAD_INVALID'
    );
  }
}

/**
 * Verifies a data URL is strictly a raster image (never SVG/HTML/JS).
 */
export function isSafeImageDataUrl(value: string | undefined | null): boolean {
  if (!value) return false;
  return SAFE_DATA_IMAGE_PATTERN.test(value);
}

/**
 * Resolves a safe profile image URL for rendering in <img>/<AvatarImage>.
 * Allows validated raster data URLs, HTTPS URLs (HTTP in development),
 * and relative paths (resolved against the Auth API origin when configured).
 */
export function getSafeProfileImageSrc(
  value: string | undefined | null
): string | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (isSafeImageDataUrl(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (APP_CONFIG.authApiUrl) {
      try {
        const origin = new URL(APP_CONFIG.authApiUrl).origin;
        return `${origin}${trimmed}`;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (!APP_CONFIG.isProduction && parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Reads an image file safely into a validated raster data URL.
 */
export function readImageFileAsDataUrl(file: File): Promise<string> {
  validateMedicalImageFile(file);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!isSafeImageDataUrl(result)) {
        reject(
          new AppError(
            'Could not verify image contents. Please select another file.',
            'UPLOAD_INVALID'
          )
        );
        return;
      }
      resolve(result);
    };
    reader.onerror = () => {
      reject(
        new AppError(
          'Failed to read the selected file. Please try again.',
          'UPLOAD_INVALID'
        )
      );
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Strips path traversal / control characters from file names.
 */
export function sanitizeFileName(name: string, fallback = 'document'): string {
  const cleaned = name
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 120)
    .trim();
  return cleaned || fallback;
}

/**
 * Safely sanitizes user-entered text (trims control characters and caps length).
 */
export function sanitizeTextInput(value: string, maxLength = 1000): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Builds an internal application URL with properly encoded query parameters.
 */
export function buildSafeInternalUrl(
  path: string,
  params?: Record<string, string | undefined>
): string {
  const safePath = path.startsWith('/') && !path.startsWith('//') ? path : '/';
  if (!params) return safePath;

  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val.trim().length > 0) {
      search.set(key, val.trim());
    }
  });
  const query = search.toString();
  return query ? `${safePath}?${query}` : safePath;
}
