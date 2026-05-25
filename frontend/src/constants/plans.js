/**
 * Sketchify plan pricing — keep in sync with backend/config/sketchify.php
 * Currency: MAD (matches marketplace checkout).
 */

export const PLAN_CURRENCY = "MAD";

export const PLAN_PRICES = {
  basic: {
    id: "basic",
    monthly: 0,
    yearly: 0,
  },
  pro: {
    id: "pro",
    monthly: 99,
    yearly: 990,
    badge: true,
  },
};

export function planPrice(plan, billing = "monthly") {
  return billing === "yearly" ? plan.yearly : plan.monthly;
}

export function yearlyMonthlyEquivalent(plan) {
  if (!plan?.yearly) return 0;
  return Math.round((plan.yearly / 12) * 100) / 100;
}

export function yearlySavingsPercent(plan) {
  if (!plan?.monthly) return 0;
  const fullYear = plan.monthly * 12;
  if (!fullYear) return 0;
  return Math.round((1 - plan.yearly / fullYear) * 100);
}

export function formatMadAmount(amount) {
  if (amount === 0) return "0";
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

/** Build landing-page plan rows from i18n + shared prices. */
export function buildMarketingPlans(t) {
  return [
    {
      ...PLAN_PRICES.basic,
      name: t("public_landing.plans.basic.name"),
      description: t("public_landing.plans.basic.desc"),
      features: [
        t("public_landing.plans.basic.feat_1"),
        t("public_landing.plans.basic.feat_2"),
        t("public_landing.plans.basic.feat_3"),
      ],
    },
    {
      ...PLAN_PRICES.pro,
      name: t("public_landing.plans.pro.name"),
      description: t("public_landing.plans.pro.desc"),
      features: [
        t("public_landing.plans.pro.feat_1"),
        t("public_landing.plans.pro.feat_2"),
        t("public_landing.plans.pro.feat_3"),
        t("public_landing.plans.pro.feat_4"),
      ],
      badge: t("public_landing.plans.most_popular"),
    },
  ];
}
