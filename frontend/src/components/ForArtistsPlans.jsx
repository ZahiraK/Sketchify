import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Loader2 } from "lucide-react";
import {
  buildMarketingPlans,
  planPrice,
  yearlyMonthlyEquivalent,
} from "../utils/planHelpers";
import { usePlans } from "../hooks/usePlans";

function Feature({ text }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        <Check size={12} strokeWidth={3} />
      </span>
      <span className="text-[13.5px] leading-relaxed text-[#8895A6]">{text}</span>
    </li>
  );
}

export default function ForArtistsPlans({ variant = "embed", onPlanAction }) {
  const { t } = useTranslation();
  const { currency, proPlan, freePlan, loading } = usePlans();
  const [billing, setBilling] = useState("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState("pro");

  const isPage = variant === "page";
  const plans = useMemo(
    () => buildMarketingPlans(t, freePlan && proPlan ? { free: freePlan, pro: proPlan, currency, plans: [freePlan, proPlan] } : null),
    [t, freePlan, proPlan, currency]
  );
  const proSavingsPct = proPlan?.yearlySavingsPct ?? 0;
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);

  const openPlansPage = () => {
    window.open("/plans", "_blank", "noopener,noreferrer");
  };

  const handleCta = () => {
    if (onPlanAction) {
      onPlanAction(selectedPlanId);
      return;
    }
    openPlansPage();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  if (isPage) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-full max-w-xs rounded-xl bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={[
                "flex-1 rounded-lg py-2.5 text-[13px] font-bold transition",
                billing === "monthly"
                  ? "bg-white text-[#0F172A] shadow-sm"
                  : "text-[#8895A6] hover:text-[#0F172A]",
              ].join(" ")}
            >
              {t("public_landing.plans.monthly")}
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={[
                "flex-1 rounded-lg py-2.5 text-[13px] font-bold transition",
                billing === "yearly"
                  ? "bg-white text-[#0F172A] shadow-sm"
                  : "text-[#8895A6] hover:text-[#0F172A]",
              ].join(" ")}
            >
              {t("public_landing.plans.yearly")}
              {proSavingsPct > 0 ? (
                <span className="ml-1 text-[10px] font-bold text-indigo-600">
                  -{proSavingsPct}%
                </span>
              ) : null}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-col gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[20px] font-bold text-[#0F172A]">
                    {selectedPlan?.name}
                  </h2>
                  {selectedPlan?.badge ? (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                      {selectedPlan.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[#8895A6]">
                  {selectedPlan?.description}
                </p>
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="text-[36px] font-extrabold leading-none text-[#0F172A]">
                  {selectedPlan ? planPrice(selectedPlan, billing) : 0}
                  <span className="ml-1 text-base font-bold text-[#8895A6]">
                    {currency}
                  </span>
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#8895A6]">
                  {billing === "monthly"
                    ? t("public_landing.plans.monthly")
                    : t("public_landing.plans.yearly")}
                </p>
                {billing === "yearly" && selectedPlan?.id === "pro" ? (
                  <p className="mt-1 text-[12px] font-semibold text-emerald-600">
                    {yearlyMonthlyEquivalent(proPlan)} {currency}/mo
                  </p>
                ) : null}
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              {selectedPlan?.features?.map((feature) => (
                <Feature key={feature} text={feature} />
              ))}
            </ul>

            <button
              type="button"
              onClick={handleCta}
              className="mt-8 w-full rounded-xl bg-indigo-500 py-4 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition hover:bg-indigo-400 active:scale-[0.99]"
            >
              {selectedPlanId === "pro"
                ? t("public_landing.plans.upgrade_cta", {
                    defaultValue: "Get Sketchify Pro",
                  })
                : t("public_landing.plans.start_free_cta", {
                    defaultValue: "Start for free",
                  })}
            </button>
          </div>

          <div className="flex flex-col justify-center gap-3">
            {plans.map((plan) => {
              const active = plan.id === selectedPlanId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={[
                    "w-full rounded-2xl border bg-white px-5 py-4 text-left transition",
                    active
                      ? "border-indigo-200 ring-2 ring-indigo-500/20 shadow-md"
                      : "border-gray-100 shadow-sm hover:border-indigo-100 hover:shadow-md",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={[
                          "inline-flex h-4 w-4 shrink-0 rounded-full border-2",
                          active
                            ? "border-indigo-500 bg-indigo-500"
                            : "border-gray-300 bg-white",
                        ].join(" ")}
                      >
                        {active ? (
                          <span className="m-auto block h-1.5 w-1.5 rounded-full bg-white" />
                        ) : null}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-bold text-[#0F172A]">
                            {plan.name}
                          </span>
                          {plan.badge ? (
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                              {plan.badge}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[14px] font-bold text-[#0F172A]">
                        {planPrice(plan, billing)} {currency}
                      </p>
                      <p className="text-[10px] text-[#8895A6]">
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
    );
  }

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
              type="button"
              className="h-7 rounded-md bg-[#6b6bff] px-3 text-[11px] font-semibold text-white hover:opacity-90"
              onClick={openPlansPage}
            >
              {t("public_landing.plans.view_plans")}
            </button>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mx-auto flex w-full max-w-[320px] rounded-full bg-[#eef2ff] p-1">
                <button
                  type="button"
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
                  type="button"
                  onClick={() => setBilling("yearly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",
                    billing === "yearly"
                      ? "bg-[#6b6bff] text-white shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.yearly")}
                  {proSavingsPct > 0 ? (
                    <span className="ml-1 text-[9px] opacity-90">
                      (-{proSavingsPct}%)
                    </span>
                  ) : null}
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
                      {selectedPlan ? planPrice(selectedPlan, billing) : ""}{" "}
                      {currency}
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
            <div className="flex flex-col justify-center gap-3">
              {plans.map((plan) => {
                const active = plan.id === selectedPlanId;
                return (
                  <button
                    key={plan.id}
                    type="button"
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
                          {planPrice(plan, billing)} {currency}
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
