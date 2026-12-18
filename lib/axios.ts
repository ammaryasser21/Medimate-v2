import {
  aiHttpClient,
  authHttpClient,
  medicineHttpClient,
} from '@/lib/api/http-client';

// Re-export configured HTTP clients for backward compatibility
export const mainAPI = aiHttpClient;
export const mainChat = aiHttpClient;
export const api = authHttpClient;
export const medicineAPI = medicineHttpClient;

export default mainAPI;
