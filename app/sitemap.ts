import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';

const BASE_URL = 'https://medimate-v2.vercel.app';
const FALLBACK_LAST_MODIFIED = new Date('2026-12-18T00:00:00.000Z');

interface PublicRouteEntry {
  route: string;
  sourceFile: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  priority: number;
}

const PUBLIC_ROUTES: PublicRouteEntry[] = [
  {
    route: '/',
    sourceFile: 'features/home/home-page.tsx',
    changeFrequency: 'weekly',
    priority: 1.0,
  },
  {
    route: '/prescription',
    sourceFile: 'features/prescription/prescription-workspace.tsx',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    route: '/drug-interactions',
    sourceFile: 'features/drug-interactions/drug-interaction-workspace.tsx',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    route: '/medical-tests',
    sourceFile: 'features/medical-tests/medical-tests-workspace.tsx',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    route: '/chatbot',
    sourceFile: 'features/chatbot/chat-workspace.tsx',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    route: '/recommendation',
    sourceFile: 'features/medicine-guide/medicine-guide-workspace.tsx',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
];

function getLastModified(relativeFile: string): Date {
  try {
    const stat = fs.statSync(path.join(process.cwd(), relativeFile));
    return stat.mtime;
  } catch {
    return FALLBACK_LAST_MODIFIED;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((entry) => ({
    url: `${BASE_URL}${entry.route === '/' ? '' : entry.route}`,
    lastModified: getLastModified(entry.sourceFile),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
