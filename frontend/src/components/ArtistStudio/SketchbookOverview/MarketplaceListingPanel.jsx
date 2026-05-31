import React from "react";
import { Star, ShoppingBag, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../../utils/currency";

export default function MarketplaceListingPanel({
  sketchbook,
  user,
  freePlan,
  proPlan,
  listPanelOpen,
  setListPanelOpen,
  listPricePersonal,
  setListPricePersonal,
  listPriceCommercial,
  setListPriceCommercial,
  listDesc,
  setListDesc,
  isListing,
  onSave,
  onUnlist,
}) {
  const navigate = useNavigate();
  const listingLimit = freePlan?.listingLimit ?? 2;
  const freeFeePct = freePlan?.platformFeePct ?? 20;
  const proFeePct = proPlan?.platformFeePct ?? 15;

  return (
    <div className="mb-6 border border-gray-200 rounded-2xl bg-white overflow-hidden shadow-sm transition-all">
      <button
        onClick={() => setListPanelOpen(!listPanelOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
            <ShoppingBag size={18} className="text-green-600" />
          </div>
          <div className="text-left">
            <h3 className="text-[15px] font-bold text-[#0F172A] leading-tight">
              {sketchbook?.is_for_sale ? "Listed on Marketplace" : "Sell this sketchbook"}
            </h3>
            <p className="text-[12px] text-[#8895A6]">
              {sketchbook?.is_for_sale
                ? `${formatCurrency(sketchbook.price_personal)} (Personal)${sketchbook.price_commercial ? ` · ${formatCurrency(sketchbook.price_commercial)} (Commercial)` : ""}`
                : "Fans read free online — set prices for PDF/ZIP download + license."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {sketchbook?.is_for_sale && (
            <span className="px-2 py-1 bg-green-100 text-green-700 text-[11px] font-bold rounded uppercase tracking-wide">
              Active
            </span>
          )}
          <svg
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            className={`text-gray-400 transition-transform ${listPanelOpen ? "rotate-180" : ""}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {listPanelOpen && (
        <div className="p-4 md:p-6 border-t border-gray-100 bg-[#f8fafc]">
          {user?.account_plan !== "premium" && !sketchbook?.is_for_sale && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3">
              <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                <Star size={14} fill="currentColor" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-blue-900 mb-1">
                  Free Seller Limit ({user?.marketplace_listings_count || 0}/{listingLimit})
                </h4>
                <p className="text-[12px] text-blue-700 leading-relaxed">
                  Free accounts can list up to {listingLimit} sketchbooks for a {freeFeePct}% platform fee.
                  Upgrade to Pro for unlimited listings, a {proFeePct}% fee, and boosted marketplace ranking.
                </p>
                <button
                  onClick={() => navigate("/artist/pro")}
                  className="mt-3 text-[12px] font-bold text-blue-700 hover:text-blue-900 underline"
                >
                  Upgrade to Pro
                </button>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                  Personal License Price (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[11px]">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.99"
                    value={listPricePersonal}
                    onChange={(e) => setListPricePersonal(e.target.value)}
                    className="w-full pl-11 pr-3 py-2 border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:border-[#0F172A]"
                    placeholder="49.99"
                  />
                </div>
                <p className="text-[11px] text-[#8895A6] mt-1.5">
                  For personal reference, study, and non-commercial fan art.
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                  Commercial License Price (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[11px]">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.99"
                    value={listPriceCommercial}
                    onChange={(e) => setListPriceCommercial(e.target.value)}
                    className="w-full pl-11 pr-3 py-2 border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:border-[#0F172A]"
                    placeholder="199.99"
                  />
                </div>
                <p className="text-[11px] text-[#8895A6] mt-1.5">
                  For reference in paid client work, products, or advertising. Must be ≥ Personal Price.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                Marketplace Description
              </label>
              <textarea
                value={listDesc}
                onChange={(e) => setListDesc(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#0F172A] resize-none"
                placeholder="Describe what's inside. Give buyers a reason to add this to their library!"
              />

              <div className="flex items-center gap-3 mt-5">
                <button
                  onClick={onSave}
                  disabled={isListing || !listPricePersonal}
                  className="flex-1 py-2.5 bg-[#0F172A] text-white text-[13px] font-bold rounded-lg hover:bg-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isListing && <Loader2 size={14} className="animate-spin" />}
                  Save Listing
                </button>
                {sketchbook?.is_for_sale && (
                  <button
                    onClick={onUnlist}
                    disabled={isListing}
                    className="px-4 py-2.5 border border-gray-200 text-red-600 text-[13px] font-bold rounded-lg hover:bg-red-50 hover:border-red-100 transition-colors disabled:opacity-50"
                  >
                    Unlist
                  </button>
                )}
              </div>
              {sketchbook?.is_for_sale && user?.username && (
                <button
                  type="button"
                  onClick={() => window.open(`/marketplace/${user.username}/${sketchbook.id}`, "_blank")}
                  className="w-full mt-3 py-2.5 text-[13px] font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                  View on Marketplace →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
