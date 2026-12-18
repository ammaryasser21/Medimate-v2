import type { MetadataRoute } from 'next';

const BASE_URL = 'https://medimate-v2.vercel.app';

const STATIC_ROUTES = [
  '/',
  '/chatbot',
  '/prescription',
  '/medical-tests',
  '/drug-interactions',
  '/recommendation',
  '/profile',
  '/login',
  '/register',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route === '/' ? '' : route}`,
    lastModified,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : 0.8,
  }));
}
