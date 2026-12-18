import './globals.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-provider';
import { ComfortProvider } from '@/components/providers/comfort-provider';
import { AppShell } from '@/components/layout/app-shell';
import { Toaster } from '@/components/ui/toaster';
import {
  HOME_TITLE,
  OG_IMAGE,
  OG_IMAGE_PATH,
  SITE_NAME,
} from '@/lib/config/metadata';

const comfortaa = localFont({
  src: '../public/fonts/comfortaa-latin.woff2',
  weight: '300 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-comfortaa',
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
});

const SITE_DESCRIPTION =
  'Patient-centered medical assistant for prescription review, lab report insights, medication safety checks, and plain-language health guidance.';

export const metadata: Metadata = {
  metadataBase: new URL('https://medimate-v2.vercel.app'),
  title: {
    default: HOME_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_US',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE_PATH],
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={comfortaa.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ComfortProvider>
            <AuthProvider>
              <AppShell>{children}</AppShell>
              <Toaster />
            </AuthProvider>
          </ComfortProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
