import axiosInstance from './axios';
import {
  readLandingCache,
  writeLandingCache,
  clearLandingCache,
  isLandingCacheFresh,
  normalizeLandingPayload,
  filterDismissedArtists,
  dismissArtist,
  readDismissedArtists,
} from '../utils/landingCache';

let inflightRequest = null;
let inflightUserId = null;

const getLandingData = async (userId) => {
  const dismissed = userId ? [...readDismissedArtists(userId)] : [];
  const response = await axiosInstance.get('/user/landing', {
    params: dismissed.length ? { dismissed: dismissed.join(',') } : undefined,
  });
  return response.data;
};

const fetchLandingData = async (userId) => {
  if (userId && inflightRequest && inflightUserId === userId) {
    return inflightRequest;
  }

  inflightUserId = userId ?? null;
  inflightRequest = getLandingData(userId)
    .then((data) => {
      if (userId && data?.success) {
        writeLandingCache(userId, data);
      }
      return data;
    })
    .finally(() => {
      inflightRequest = null;
      inflightUserId = null;
    });

  return inflightRequest;
};

const prefetchLandingData = async (userId) => {
  if (!userId) return null;

  const cached = readLandingCache(userId);
  if (cached?.success) return cached;

  return fetchLandingData(userId);
};

const getLandingDataForUser = async (userId, { force = false } = {}) => {
  if (!force) {
    const cached = readLandingCache(userId);
    if (cached?.success) {
      return cached;
    }
  }

  return fetchLandingData(userId);
};

const mapArtistCard = (artist) => ({
  id: artist.id,
  username: artist.username,
  name: artist.name || artist.display_name || artist.username || 'Artist',
  image: artist.image ?? artist.avatar_url ?? null,
  is_following: artist.is_following ?? false,
  followers_count: artist.followers_count ?? 0,
});

const fetchRecommendedFallback = async (userId, { excludeIds = [], limit = 4 } = {}) => {
  if (!userId || limit <= 0) return [];

  const dismissed = readDismissedArtists(userId);
  const exclude = new Set([userId, ...excludeIds, ...dismissed]);

  const pick = (items) =>
    (items || []).filter((artist) => !exclude.has(artist.id)).slice(0, limit);

  const loadPage = async (personalized) => {
    const response = await axiosInstance.get('/artists', {
      params: {
        page: 1,
        ...(personalized ? { personalized: 1 } : {}),
      },
    });

    if (!response.data?.success) return [];
    return pick(response.data.data);
  };

  try {
    const personalized = await loadPage(true);
    if (personalized.length >= limit) {
      return personalized.map(mapArtistCard);
    }

    const general = await loadPage(false);
    const seen = new Set(personalized.map((artist) => artist.id));
    const merged = [
      ...personalized,
      ...general.filter((artist) => !seen.has(artist.id)),
    ].slice(0, limit);

    return merged.map(mapArtistCard);
  } catch (error) {
    console.error('Failed to load fallback recommended artists:', error);
    return [];
  }
};

const enrichLandingPayload = async (data, userId, { targetCount = 4 } = {}) => {
  const normalized = normalizeLandingPayload(data, userId);
  if (!userId) return normalized;

  const missing = targetCount - normalized.recommendedForUser.length;
  if (missing <= 0) return normalized;

  const fallback = await fetchRecommendedFallback(userId, {
    excludeIds: normalized.recommendedForUser.map((artist) => artist.id),
    limit: missing,
  });

  if (!fallback.length) return normalized;

  return {
    ...normalized,
    recommendedForUser: [...normalized.recommendedForUser, ...fallback],
  };
};

const applyLandingPayload = (data, userId) => {
  const normalized = normalizeLandingPayload(data, userId);
  if (!userId || normalized.recommendedForUser.length >= 4) {
    return {
      immediate: normalized,
      enrichment: Promise.resolve(normalized),
    };
  }

  return {
    immediate: normalized,
    enrichment: enrichLandingPayload(data, userId).catch(() => normalized),
  };
};

export default {
  getLandingData,
  fetchLandingData,
  prefetchLandingData,
  getLandingDataForUser,
  readLandingCache,
  writeLandingCache,
  clearLandingCache,
  isLandingCacheFresh,
  normalizeLandingPayload,
  enrichLandingPayload,
  applyLandingPayload,
  fetchRecommendedFallback,
  filterDismissedArtists,
  dismissArtist,
};
