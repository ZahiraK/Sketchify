const CACHE_PREFIX = "sketchify_landing_v1";
const DISMISSED_PREFIX = "sketchify_landing_dismissed_v1";
const CACHE_TTL_MS = 2 * 60 * 1000;

function cacheKey(userId) {
  return `${CACHE_PREFIX}_${userId}`;
}

function dismissedKey(userId) {
  return `${DISMISSED_PREFIX}_${userId}`;
}

export function readLandingCache(userId) {
  if (!userId) return null;

  try {
    const raw = sessionStorage.getItem(cacheKey(userId));
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed?.data || !parsed?.ts) return null;
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;

    return parsed.data;
  } catch {
    return null;
  }
}

export function isLandingCacheFresh(userId) {
  return readLandingCache(userId)?.success === true;
}

export function writeLandingCache(userId, data) {
  if (!userId || !data?.success) return;

  try {
    sessionStorage.setItem(
      cacheKey(userId),
      JSON.stringify({ data, ts: Date.now() }),
    );
  } catch {
    // Ignore quota / private mode errors.
  }
}

export function clearLandingCache(userId) {
  if (!userId) return;

  try {
    sessionStorage.removeItem(cacheKey(userId));
  } catch {
    // Ignore.
  }
}

export function readDismissedArtists(userId) {
  if (!userId) return new Set();

  try {
    const raw = localStorage.getItem(dismissedKey(userId));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    const ids = Array.isArray(parsed) ? parsed : [];
    return new Set(ids.map((id) => Number(id)).filter((id) => !Number.isNaN(id)));
  } catch {
    return new Set();
  }
}

export function dismissArtist(userId, artistId) {
  if (!userId || !artistId) return;

  const dismissed = readDismissedArtists(userId);
  dismissed.add(artistId);

  try {
    localStorage.setItem(
      dismissedKey(userId),
      JSON.stringify([...dismissed]),
    );
  } catch {
    // Ignore.
  }
}

export function filterDismissedArtists(userId, artists) {
  if (!userId || !Array.isArray(artists)) return artists ?? [];

  const dismissed = readDismissedArtists(userId);
  if (!dismissed.size) return artists;

  return artists.filter((artist) => !dismissed.has(Number(artist.id)));
}

export function normalizeLandingPayload(data, userId = null) {
  const recommendedForUser = filterDismissedArtists(
    userId,
    data.recommendedForUser || [],
  );

  return {
    continueWhereYouLeftOff: data.continueWhereYouLeftOff || [],
    recommendedForUser,
    liveSessions: data.liveSessions || [],
  };
}
