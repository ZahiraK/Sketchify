import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

function Feature({ text }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-sm">{text}</span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eef2ff] text-[#6b6bff]">
        ✓
      </span>
    </li>
  );
}

export default function ForArtistsPlans() {
  const { t } = useTranslation();
  const [billing, setBilling] = useState("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState("pro");

  const plans = useMemo(
    () => [
      {
        id: "basic",
        name: t("public_landing.plans.basic.name"),
        description: t("public_landing.plans.basic.desc"),
        monthly: 0,
        yearly: 0,
        features: [
          t("public_landing.plans.basic.feat_1"),
          t("public_landing.plans.basic.feat_2"),
          t("public_landing.plans.basic.feat_3"),
        ],
      },
      {
        id: "pro",
        name: t("public_landing.plans.pro.name"),
        description: t("public_landing.plans.pro.desc"),
        monthly: 500,
        yearly: 5000,
        features: [
          t("public_landing.plans.pro.feat_1"),
          t("public_landing.plans.pro.feat_2"),
          t("public_landing.plans.pro.feat_3"),
          t("public_landing.plans.pro.feat_4"),
        ],
        badge: t("public_landing.plans.most_popular"),
      },
      {
        id: "premium",
        name: t("public_landing.plans.premium.name"),
        description: t("public_landing.plans.premium.desc"),
        monthly: 800,
        yearly: 8000,
        features: [
          t("public_landing.plans.premium.feat_1"),
          t("public_landing.plans.premium.feat_2"),
          t("public_landing.plans.premium.feat_3"),
          t("public_landing.plans.premium.feat_4"),
        ],
      },
    ],
    [t],
  );

  const priceFor = (plan) => (billing === "monthly" ? plan.monthly : plan.yearly);
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);

  return (
    <section id="forarticle" className="bg-white py-20 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-2">
            {t("plans.title")}{" "}
            <span className="text-indigo-500">{t("plans.for_artists")}</span>
          </h2>
          <p className="text-gray-600 text-sm">{t("plans.subtitle")}</p>
        </div>
        <div className="rounded-md bg-[#c8ccff] p-6 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {t("public_landing.plans.create_studio_title")}
              </h3>
              <p className="mt-1 text-[11px] text-white/80">
                {t("public_landing.plans.create_studio_sub")}
              </p>
            </div>
            <button
              className="h-7 rounded-md bg-[#6b6bff] px-3 text-[11px] font-semibold text-white hover:opacity-90"
              onClick={() => (window.location.href = "/auth")}
            >
              {t("public_landing.plans.view_plans")}
            </button>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mx-auto flex w-full max-w-[320px] rounded-full bg-[#eef2ff] p-1">
                <button
                  onClick={() => setBilling("monthly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",
                    billing === "monthly"
                      ? "bg-white text-[#6b6bff] shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.monthly")}
                </button>
                <button
                  onClick={() => setBilling("yearly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",
                    billing === "yearly"
                      ? "bg-[#6b6bff] text-white shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.yearly")}
                </button>
              </div>
              <div className="mt-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedPlan?.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedPlan?.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {selectedPlan ? priceFor(selectedPlan) : ""}{" "}
                      {t("public_landing.plans.mad")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {billing === "monthly"
                        ? t("public_landing.plans.monthly")
                        : t("public_landing.plans.yearly")}
                    </p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3 text-sm text-slate-700">
                  {selectedPlan?.features?.map((feature) => (
                    <Feature key={feature} text={feature} />
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-3">
              {plans.map((plan) => {
                const active = plan.id === selectedPlanId;
                return (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={[
                      "w-full rounded-xl bg-white px-4 py-4 text-left shadow-sm transition",
                      active
                        ? "ring-2 ring-[#6b6bff] shadow-md"
                        : "hover:shadow-md",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <span
                          className={[
                            "mt-1 inline-flex h-3 w-3 rounded-full border",
                            active
                              ? "border-[#6b6bff] bg-[#6b6bff]"
                              : "border-slate-300 bg-white",
                          ].join(" ")}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              {plan.name}
                            </span>
                            {plan.badge ? (
                              <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-semibold text-[#6b6bff]">
                                {plan.badge}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {plan.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">
                          {priceFor(plan)} {t("public_landing.plans.mad")}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {billing === "monthly"
                            ? t("public_landing.plans.monthly")
                            : t("public_landing.plans.yearly")}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
