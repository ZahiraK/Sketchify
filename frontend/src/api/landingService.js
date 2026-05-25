import axiosInstance from './axios';
import {
  readLandingCache,
  writeLandingCache,
  clearLandingCache,
  normalizeLandingPayload,
  filterDismissedArtists,
  dismissArtist,
} from '../utils/landingCache';

let inflightRequest = null;
let inflightUserId = null;

const getLandingData = async () => {
  const response = await axiosInstance.get('/user/landing');
  return response.data;
};

const fetchLandingData = async (userId) => {
  if (userId && inflightRequest && inflightUserId === userId) {
    return inflightRequest;
  }

  inflightUserId = userId ?? null;
  inflightRequest = getLandingData()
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

export default {
  getLandingData,
  fetchLandingData,
  prefetchLandingData,
  getLandingDataForUser,
  readLandingCache,
  writeLandingCache,
  clearLandingCache,
  normalizeLandingPayload,
  filterDismissedArtists,
  dismissArtist,
};
