import { useCallback } from "react";
import { useTranslation } from "react-i18next";

export function useAdminT() {
  const { t, i18n } = useTranslation();

  const ta = useCallback((key, options) => t(`admin.${key}`, options), [t]);

  const tEnum = useCallback(
    (group, value) => {
      if (!value) return "";
      const key = `admin.enums.${group}.${String(value).toLowerCase()}`;
      const translated = t(key, { defaultValue: "" });
      return translated || String(value);
    },
    [t],
  );

  const tStatus = useCallback((value) => tEnum("status", value), [tEnum]);
  const tReview = useCallback((value) => tEnum("reviewStatus", value), [tEnum]);
  const tRole = useCallback((value) => tEnum("role", value), [tEnum]);
  const tLicense = useCallback((value) => tEnum("license", value), [tEnum]);

  const tIssue = useCallback(
    (item) => {
      if (!item) return "";
      if (item.issue === "hidden") return ta("dashboard.issues.hidden");
      if (item.issue === "ai_failed") {
        const match = String(item.issue_label || "").match(/(\d+)/);
        const count = match ? match[1] : null;
        if (count) return ta("dashboard.issues.aiFailedCount", { count });
        return ta("dashboard.issues.aiFailed");
      }
      return item.issue_label || tReview(item.review_status);
    },
    [ta, tReview],
  );

  return { ta, t, i18n, tEnum, tStatus, tReview, tRole, tLicense, tIssue };
}

export const ADMIN_NAV_KEYS = [
  { key: "nav.dashboard", icon: "LayoutDashboard", to: "/admin" },
  { key: "nav.users", icon: "Users", to: "/admin/users" },
  { key: "nav.verifyArtists", icon: "ShieldCheck", to: "/admin/verify-artists" },
  { key: "nav.sketchbooks", icon: "BookOpen", to: "/admin/sketchbooks" },
  { key: "nav.comments", icon: "MessageSquare", to: "/admin/comments" },
  { key: "nav.aiQueue", icon: "Cpu", to: "/admin/ai-queue" },
  { key: "nav.listings", icon: "ShoppingBag", to: "/admin/marketplace" },
  { key: "nav.sales", icon: "FileText", to: "/admin/sales" },
  { key: "nav.fees", icon: "DollarSign", to: "/admin/marketplace-fees" },
  { key: "nav.payouts", icon: "CreditCard", to: "/admin/payouts" },
  { key: "nav.settings", icon: "Settings", to: "/admin/settings" },
  { key: "nav.profile", icon: "UserCircle", to: "/admin/profile" },
];
