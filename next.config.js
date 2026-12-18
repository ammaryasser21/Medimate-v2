/** @type {import('next').NextConfig} */
const isProduction = process.env.NODE_ENV === 'production';

function extractOrigin(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || (!isProduction && parsed.protocol === 'http:')) {
      return parsed.origin;
    }
  } catch {
    return null;
  }
  return null;
}

const configuredApiOrigins = [
  extractOrigin(process.env.NEXT_PUBLIC_API_URL),
  extractOrigin(process.env.NEXT_PUBLIC_AUTH_API_URL),
  extractOrigin(process.env.NEXT_PUBLIC_MEDICINE_API_URL),
].filter(Boolean);

const devLocalOrigins = !isProduction
  ? ['http://localhost:5000', 'http://localhost:5001', 'http://localhost:3001']
  : [];

const connectSrc = Array.from(
  new Set(["'self'", ...configuredApiOrigins, ...devLocalOrigins])
).join(' ');

const medicineImageOrigin = extractOrigin(
  process.env.NEXT_PUBLIC_MEDICINE_IMAGE_ORIGIN
);

const imgSrc = Array.from(
  new Set([
    "'self'",
    'data:',
    'blob:',
    'https:',
    ...configuredApiOrigins,
    ...devLocalOrigins,
    ...(medicineImageOrigin ? [medicineImageOrigin] : []),
  ])
).join(' ');

const scriptSrc = isProduction
  ? "'self' 'unsafe-inline'"
  : "'self' 'unsafe-inline' 'unsafe-eval'";

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'Cross-Origin-Opener-Policy',
    value: 'same-origin',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      `img-src ${imgSrc}`,
      `connect-src ${connectSrc}`,
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = nextConfig;
