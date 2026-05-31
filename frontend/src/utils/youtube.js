/** Extract YouTube video ID from common URL formats. */
export function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.trim().match(
    /(?:youtube\.com\/(?:watch\?(?:[^&]+&)*v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function isValidYouTubeUrl(url) {
  return !!extractYouTubeId(url);
}

export function getYouTubeEmbedUrl(url, { autoplay = true } = {}) {
  const id = extractYouTubeId(url);
  if (!id) return null;
  const params = autoplay ? "?autoplay=1&rel=0&modestbranding=1" : "?rel=0&modestbranding=1";
  return `https://www.youtube.com/embed/${id}${params}`;
}

export function getYouTubeThumbnail(url) {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}
