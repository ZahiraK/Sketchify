import React, { useState } from "react";
import {
  Check,
  Zap,
  Image as ImageIcon,
  Sparkles,
  TrendingUp,
  HelpCircle,
  Loader2,
} from "lucide-react";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { usePlans } from "../../hooks/usePlans";
import { yearlyMonthlyEquivalent } from "../../utils/planHelpers";
import { formatCurrency } from "../../utils/currency";

const ProUpgradePage = () => {
  const { user } = useSelector((state) => state.auth);
  const { proPlan, loading: plansLoading } = usePlans();
  const [billing, setBilling] = useState("yearly");
  const [loading, setLoading] = useState(false);

  const isPro = user?.account_plan === "premium";
  const savingsPct = proPlan?.yearlySavingsPct ?? 0;
  const monthlyDisplay = proPlan
    ? billing === "yearly"
      ? formatCurrency(yearlyMonthlyEquivalent(proPlan))
      : formatCurrency(proPlan.monthly)
    : "—";
  const yearlyBill = proPlan ? formatCurrency(proPlan.yearly) : "—";

  const listingsCount = user?.marketplace_listings_count ?? 0;
  const storageUsedGb = user?.storage_used_mb
    ? (user.storage_used_mb / 1024).toFixed(1)
    : null;
  const storageLimitGb = user?.storage_limit_mb
    ? (user.storage_limit_mb / 1024).toFixed(0)
    : proPlan
      ? (proPlan.storageLimitMb / 1024).toFixed(0)
      : "10";

  const proIncludes = proPlan
    ? [
        proPlan.listingLimit == null
          ? "Unlimited marketplace listings"
          : `Up to ${proPlan.listingLimit} marketplace listings`,
        `${proPlan.platformFeePct}% platform fee — keep ${100 - proPlan.platformFeePct}% of sales`,
        "Boosted ranking & Pro Artist badge",
        `${(proPlan.storageLimitMb / 1024).toFixed(0)} GB studio storage`,
      ]
    : [
        "Unlimited marketplace listings",
        "15% platform fee — keep 85% of sales",
        "Boosted ranking & Pro Artist badge",
        "10 GB studio storage",
      ];

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.post("/pro/subscribe", { interval: billing });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      } else {
        toast.error("Failed to generate checkout link.");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePortal = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.post("/pro/portal");
      window.location.href = res.data.portal_url;
    } catch {
      toast.error("Failed to open billing portal.");
    } finally {
      setLoading(false);
    }
  };

  const upgradeFeatures = [
    { icon: <Zap size={18} className="text-amber-500" />, title: "Unlimited Marketplace Listings", desc: "List as many sketchbooks for sale as you want — free accounts are capped at 2." },
    { icon: <Sparkles size={18} className="text-purple-500" />, title: "Boosted Marketplace Ranking", desc: "Show up higher in browse results and get the 'Pro Artist' badge." },
    { icon: <TrendingUp size={18} className="text-green-500" />, title: "Lower Platform Fees", desc: proPlan ? `Keep ${100 - proPlan.platformFeePct}% of your earnings instead of 80%.` : "Keep 85% of your earnings instead of 80%." },
    { icon: <ImageIcon size={18} className="text-blue-500" />, title: `${storageLimitGb} GB Studio Storage`, desc: "Upload more sketchbooks and high-resolution pages without hitting the 500 MB free limit." },
  ];

  if (plansLoading) {
    return (
      <main className="flex flex-1 min-h-[calc(100vh-73px)] w-full items-center justify-center">
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </main>
    );
  }

  return (
    <main className="flex flex-1 min-h-[calc(100vh-73px)] w-full items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl space-y-8 animate-fadeIn">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-[32px] md:text-[40px] font-extrabold text-[#0F172A] leading-tight mb-4 tracking-tight">
          {isPro ? (
            <>You&apos;re on <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">Pro</span></>
          ) : (
            <>Level up your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">art career</span></>
          )}
        </h1>
        <p className="text-[15px] md:text-[17px] text-[#8895A6] leading-relaxed">
          {isPro
            ? "Manage your subscription and see what's included."
            : "Get unlimited marketplace listings, lower fees, and more storage — designed for artists who want to earn from their sketchbooks."}
        </p>
      </div>

      {isPro ? (
        <div className="grid md:grid-cols-[1fr_340px] gap-8 items-start">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
            <h3 className="text-[20px] font-bold text-[#0F172A] mb-6">Your plan includes</h3>
            <ul className="space-y-3">
              {proIncludes.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[14px] text-[#0F172A]">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="my-8 h-px bg-gray-100" />
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#8895A6] mb-3">
              Your usage
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#0F172A]">
              <span>{listingsCount} marketplace listing{listingsCount === 1 ? "" : "s"}</span>
              {storageUsedGb ? (
                <span>{storageUsedGb} / {storageLimitGb} GB storage</span>
              ) : (
                <span>Up to {storageLimitGb} GB storage</span>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/50 p-8 shadow-sm">
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
                <p className="mt-4 text-[12px] font-bold uppercase tracking-wider text-[#8895A6]">
                  Current plan
                </p>
                <p className="text-[28px] font-extrabold leading-tight text-[#0F172A]">
                  {proPlan?.label ?? "Sketchify Pro"}
                </p>
              </div>

              <button
                type="button"
                onClick={handlePortal}
                disabled={loading}
                className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[15px] font-bold rounded-xl transition-all shadow-sm active:scale-[0.99] disabled:opacity-70"
              >
                {loading ? "Opening..." : "Manage subscription"}
              </button>

              <p className="text-[12px] leading-relaxed text-[#8895A6]">
                Update billing, change plan, or cancel from the Stripe customer portal.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_380px] gap-8 items-start">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm h-full">
            <h3 className="text-[20px] font-bold text-[#0F172A] mb-6">Everything you get</h3>
            <div className="space-y-6">
              {upgradeFeatures.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                    {f.icon}
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-[#0F172A] mb-1">{f.title}</h4>
                    <p className="text-[13.5px] text-[#8895A6] leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-8 h-px bg-gray-100" />

            <div className="flex gap-3 items-start text-indigo-700 bg-indigo-50 p-4 rounded-2xl">
              <HelpCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[13px] mb-1">Pays for itself as you grow</h4>
                <p className="text-[12px] opacity-90 leading-relaxed">
                  Unlock unlimited listings and keep an extra 5% on every sale. Most active
                  artists cover the {formatCurrency(proPlan?.monthly ?? 9.99)}/mo plan with just a few sales.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/50 p-8 shadow-sm">
            <div className="mb-8 flex rounded-xl bg-white/80 p-1 ring-1 ring-indigo-100">
              <button
                type="button"
                className={`flex-1 py-2 text-[13px] font-bold rounded-lg transition-all ${billing === "monthly" ? "bg-white text-[#0F172A] shadow-sm" : "text-[#8895A6] hover:text-[#0F172A]"}`}
                onClick={() => setBilling("monthly")}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-[13px] font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${billing === "yearly" ? "bg-white text-[#0F172A] shadow-sm" : "text-[#8895A6] hover:text-[#0F172A]"}`}
                onClick={() => setBilling("yearly")}
              >
                Yearly
                {savingsPct > 0 ? (
                  <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] rounded-md uppercase tracking-wider">
                    Save {savingsPct}%
                  </span>
                ) : null}
              </button>
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-[12px] font-bold mb-2 uppercase tracking-wider text-[#8895A6]">Pricing</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-[48px] font-extrabold leading-none text-[#0F172A]">{monthlyDisplay}</span>
                  <span className="text-[15px] font-medium text-[#8895A6]">/ mo</span>
                </div>
                {billing === "yearly" && proPlan && (
                  <p className="text-emerald-600 text-[13px] font-semibold mt-2">
                    Billed {yearlyBill} once per year.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-[#0F172A]">
                  <Check size={18} className="text-indigo-500" />
                  <span className="text-[14px] font-medium">Cancel anytime</span>
                </div>
                <div className="flex items-center gap-3 text-[#0F172A]">
                  <Check size={18} className="text-indigo-500" />
                  <span className="text-[14px] font-medium">Secure payment via Stripe</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUpgrade}
                disabled={loading || !proPlan}
                className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[15px] font-bold rounded-xl transition-all shadow-sm active:scale-[0.99] disabled:opacity-70 flex items-center justify-center"
              >
                {loading ? "Preparing Checkout..." : `Get Pro ${billing === "yearly" ? "Yearly" : "Monthly"}`}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </main>
  );
};

export default ProUpgradePage;
