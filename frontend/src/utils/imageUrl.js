/**
 * Resolve Laravel storage URLs for dev (Vite proxy) and production.
 */
function getStorageBaseUrl() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    return apiUrl.replace(/\/api\/?$/, "");
  }
  // Dev: relative paths use Vite /storage proxy
  if (import.meta.env.DEV) {
    return "";
  }
  return "http://127.0.0.1:8000";
}

const BASE_URL = getStorageBaseUrl();

function joinStoragePath(path) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return BASE_URL ? `${BASE_URL}${clean}` : clean;
}

export const getImageUrl = (url) => {
  if (!url) return null;

  if (typeof url === "string" && url.startsWith("http")) {
    if (url.includes("localhost") || url.includes("127.0.0.1")) {
      const pathParts = url.split("/storage/");
      if (pathParts.length > 1) {
        return joinStoragePath(`/storage/${pathParts[1]}`);
      }
    }
    return url;
  }

  let cleanUrl = String(url).startsWith("/") ? String(url) : String(url);

  if (cleanUrl.startsWith("/storage/")) {
    return joinStoragePath(cleanUrl);
  }

  if (cleanUrl.startsWith("storage/")) {
    return joinStoragePath(`/${cleanUrl}`);
  }

  if (cleanUrl.startsWith("/")) {
    return joinStoragePath(cleanUrl);
  }

  return joinStoragePath(`/storage/${cleanUrl}`);
};
