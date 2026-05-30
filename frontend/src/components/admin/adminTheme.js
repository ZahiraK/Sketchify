/** Shared admin styling — mirrors Artist Studio dashboard tokens */
export const ADMIN_BRAND = "#6366F1";

export const adminBrandLight = (brand = ADMIN_BRAND) => `${brand}12`;
export const adminBrandShadow = (brand = ADMIN_BRAND) => `0 4px 14px ${brand}40`;

export const adminCardClass =
  "bg-white rounded-2xl border border-gray-100 shadow-sm";

export const adminInputClass =
  "w-full border border-gray-100 rounded-xl px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-200 transition-all";
