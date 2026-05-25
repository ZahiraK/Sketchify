import axiosInstance from "./axios";

let cachedPayload = null;
let inflight = null;

/** Fetch public plan pricing from GET /api/plans (cached for session). */
export async function fetchPlans({ force = false } = {}) {
  if (!force && cachedPayload) {
    return cachedPayload;
  }
  if (!force && inflight) {
    return inflight;
  }

  inflight = axiosInstance
    .get("/plans")
    .then((res) => {
      cachedPayload = res.data;
      inflight = null;
      return cachedPayload;
    })
    .catch((err) => {
      inflight = null;
      throw err;
    });

  return inflight;
}

export function clearPlansCache() {
  cachedPayload = null;
  inflight = null;
}
