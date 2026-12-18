import type { Metadata } from 'next';

export const SITE_NAME = 'Medimate';
export const HOME_TITLE = 'Medimate — Prescription review, explained.';
export const OG_IMAGE_PATH = '/og.jpg';

export const OG_IMAGE = {
  url: OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: 'Medimate — prescriptions and lab reports, read back in plain language',
} as const;

interface RouteMetadataOptions {
  /** Page title segment (formatted via root template as `{title} — Medimate`). Ignored if `absoluteTitle` is provided. */
  title?: string;
  /** Exact full document title (used for Home). */
  absoluteTitle?: string;
  description: string;
  /** Route path relative to metadataBase (e.g. '/', '/prescription'). Never hardcodes the host. */
  path: string;
  /** Private/authenticated routes receive noindex, nofollow. */
  isPrivate?: boolean;
}

export function createRouteMetadata({
  title,
  absoluteTitle,
  description,
  path,
  isPrivate = false,
}: RouteMetadataOptions): Metadata {
  const resolvedTitle = absoluteTitle ?? `${title} — ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title: resolvedTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description,
      images: [OG_IMAGE_PATH],
    },
    ...(isPrivate
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
