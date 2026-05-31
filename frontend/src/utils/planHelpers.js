export function planPrice(plan, billing = "monthly") {
  if (!plan) return 0;
  return billing === "yearly" ? plan.yearly : plan.monthly;
}

export function yearlyMonthlyEquivalent(plan) {
  if (!plan) return 0;
  if (plan.yearlyMonthlyEquivalent != null) return plan.yearlyMonthlyEquivalent;
  if (!plan.yearly) return 0;
  return Math.round((plan.yearly / 12) * 100) / 100;
}

export function yearlySavingsPercent(plan) {
  if (!plan?.monthly) return 0;
  const fullYear = plan.monthly * 12;
  if (!fullYear || !plan.yearly) return 0;
  return Math.round((1 - plan.yearly / fullYear) * 100);
}

export function formatMadAmount(amount) {
  if (amount === 0) return "0";
  return Number.isInteger(amount) ? String(amount) : Number(amount).toFixed(2);
}

/** Normalize GET /api/plans payload for UI components. */
export function normalizePlansPayload(payload) {
  if (!payload?.plans?.length) {
    return null;
  }

  const plans = payload.plans.map((p) => {
    const monthly = Number(p.monthly_price ?? 0);
    const yearly = Number(p.yearly_price ?? 0);

    return {
      id: p.id,
      accountPlan: p.account_plan,
      label: p.label,
      monthly,
      yearly,
      yearlyMonthlyEquivalent:
        p.yearly_monthly_equivalent != null
          ? Number(p.yearly_monthly_equivalent)
          : yearly
            ? Math.round((yearly / 12) * 100) / 100
            : 0,
      yearlySavingsPct:
        p.yearly_savings_pct != null
          ? Number(p.yearly_savings_pct)
          : yearlySavingsPercent({ monthly, yearly }),
      storageLimitMb: Number(p.storage_limit_mb ?? 0),
      listingLimit: p.marketplace_listing_limit,
      platformFeePct: Number(p.platform_fee_pct ?? 0),
    };
  });

  return {
    currency: payload.currency || "USD",
    plans,
    free: plans.find((p) => p.id === "basic") ?? plans[0],
    pro: plans.find((p) => p.id === "pro") ?? plans[1],
  };
}

/** Merge API prices with i18n marketing copy. */
export function buildMarketingPlans(t, normalized) {
  if (!normalized) return [];

  const { free, pro, currency } = normalized;

  return [
    {
      ...free,
      currency,
      name: t("public_landing.plans.basic.name"),
      description: t("public_landing.plans.basic.desc"),
      features: [
        t("public_landing.plans.basic.feat_1"),
        t("public_landing.plans.basic.feat_2"),
        t("public_landing.plans.basic.feat_3"),
      ],
    },
    {
      ...pro,
      currency,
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
