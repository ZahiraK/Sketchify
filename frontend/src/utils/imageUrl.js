/**
 * Utility to handle image URLs from Laravel.
 * It ensures that images stored in the 'public' disk are accessible,
 * handling potential domain mismatches (localhost vs 127.0.0.1) or relative paths.
 */
const BASE_URL = 'http://localhost:8000';

export const getImageUrl = (url) => {
  if (!url) return null;
  
  // If it's already a full external URL
  if (typeof url === 'string' && url.startsWith('http')) {
    // Normalize any localhost or 127.0.0.1 variants to our BASE_URL
    if (url.includes('localhost') || url.includes('127.0.0.1')) {
      const pathParts = url.split('/storage/');
      if (pathParts.length > 1) {
        return `${BASE_URL}/storage/${pathParts[1]}`;
      }
      
      // Fallback: simple string replacement if /storage/ isn't found
      return url
        .replace('http://127.0.0.1:8000', BASE_URL)
        .replace('http://127.0.0.1', BASE_URL)
        .replace('http://localhost:8000', BASE_URL)
        .replace('http://localhost:80', BASE_URL)
        .replace('http://localhost/', `${BASE_URL}/`)
        .replace('http://localhost', BASE_URL);
    }
    return url;
  }
  
  let cleanUrl = String(url).startsWith('/') ? String(url).substring(1) : String(url);
  
  // If it's a relative path starting with storage/, prefix it with the base URL.
  if (cleanUrl.startsWith('storage/')) {
    return `${BASE_URL}/${cleanUrl}`;
  }
  
  // If it's just a path, prefix with storage/ and base URL.
  return `${BASE_URL}/storage/${cleanUrl}`;
};
