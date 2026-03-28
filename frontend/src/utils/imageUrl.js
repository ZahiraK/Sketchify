/**
 * Utility to handle image URLs from Laravel.
 * It ensures that images stored in the 'public' disk are accessible,
 * handling potential domain mismatches (localhost vs 127.0.0.1) or relative paths.
 */
const BASE_URL = 'http://127.0.0.1:8000';

export const getImageUrl = (url) => {
  if (!url) return null;
  
  // If it's already a full external URL (like an S3 bucket or placeholder), return it.
  if (url.startsWith('http')) {
    // Replace localhost with 127.0.0.1 if needed to avoid CORS or host resolution issues
    return url.replace('http://localhost:8000', BASE_URL)
              .replace('http://localhost', BASE_URL);
  }
  
  // If it's a relative path starting with storage/, prefix it with the base URL.
  if (url.startsWith('storage/')) {
    return `${BASE_URL}/${url}`;
  }
  
  // If it's just a path, prefix with storage/ and base URL.
  return `${BASE_URL}/storage/${url}`;
};
