import { useEffect, useState } from "react";
import { fetchPlans } from "../api/plans";
import { normalizePlansPayload } from "../utils/planHelpers";

export function usePlans() {
  const [normalized, setNormalized] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchPlans()
      .then((payload) => {
        if (!cancelled) {
          setNormalized(normalizePlansPayload(payload));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    loading,
    error,
    currency: normalized?.currency ?? "USD",
    plans: normalized?.plans ?? [],
    freePlan: normalized?.free ?? null,
    proPlan: normalized?.pro ?? null,
  };
}
