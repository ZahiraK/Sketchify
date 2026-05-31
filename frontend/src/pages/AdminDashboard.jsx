import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axios";
import AdminAvatar from "../components/admin/AdminAvatar";
import DashboardStatCard from "../components/ArtistStudio/DashboardStatCard";
import {
  Users, Briefcase, CreditCard,
  ShieldCheck, MessageSquare, DollarSign, Clock, ShoppingCart,
  Cpu, ChevronRight, AlertCircle, ArrowUpRight, BookOpen,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { ADMIN_BRAND, adminBrandShadow, adminCardClass } from "../components/admin/adminTheme";
import { useAdminT } from "../utils/adminI18n";

const ActionQueue = React.memo(({ counts, navigate, brand }) => {
  const { ta } = useAdminT();
  const brandShadow = adminBrandShadow(brand);
  const items = useMemo(() => [
    { labelKey: "dashboard.actionQueue.failedAiPages", count: counts?.failed_ai, icon: AlertCircle, path: "/admin/ai-queue?status=failed" },
    { labelKey: "dashboard.actionQueue.hiddenByAdmin", count: counts?.hidden_by_admin, icon: Clock, path: "/admin/sketchbooks?status=hidden" },
    { labelKey: "dashboard.actionQueue.unverifiedArtists", count: counts?.unverified_artists, icon: ShieldCheck, path: "/admin/verify-artists" },
    { labelKey: "dashboard.actionQueue.artistBalances", count: counts?.pending_payouts, icon: CreditCard, path: "/admin/payouts" },
  ], [counts]);

  return (
    <div className={`${adminCardClass} p-4 md:p-5`}>
      <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-4">{ta("dashboard.actionQueue.title")}</h3>
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {items.map(({ labelKey, count, icon: Icon, path }) => (
          <button
            key={labelKey}
            type="button"
            onClick={() => navigate(path)}
            className="flex items-center gap-3 md:gap-4 bg-white border border-gray-100 rounded-2xl px-3 md:px-5 py-3 md:py-4 transition-all group text-left"
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = brand;
              e.currentTarget.style.boxShadow = `0 4px 12px ${brand}15`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            <div
              className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{ backgroundColor: brand, boxShadow: brandShadow }}
            >
              <Icon size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[#0F172A] text-[18px] md:text-[20px]">{count ?? 0}</p>
              <p className="text-[#8895A6] text-[10px] md:text-[11px] truncate">{ta(labelKey)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
});

const RecentPurchases = React.memo(({ purchases, navigate, brand }) => {
  const { ta, tLicense } = useAdminT();

  return (
    <div className={`${adminCardClass} flex flex-col`}>
      <div className="flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b border-gray-100">
        <h3 className="font-bold text-[#0F172A] text-[14px] md:text-[15px]">{ta("dashboard.recentPurchases.title")}</h3>
        <button
          type="button"
          onClick={() => navigate("/admin/sales")}
          className="text-[11px] font-semibold hover:underline"
          style={{ color: brand }}
        >
          {ta("common.viewAll")}
        </button>
      </div>
      <div className="flex flex-col divide-y divide-gray-50 flex-1">
        {(purchases ?? []).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2">
            <ShoppingCart size={24} className="text-gray-200" />
            <p className="text-[12px] text-[#8895A6]">{ta("dashboard.recentPurchases.empty")}</p>
          </div>
        ) : purchases.map((p) => (
          <div key={p.id} className="flex items-start gap-3 px-4 md:px-5 py-3 md:py-4">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: `${brand}12` }}
            >
              <ShoppingCart size={14} style={{ color: brand }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px] truncate">{p.sketchbook_title}</p>
              <p className="text-[#8895A6] text-[10px] md:text-[11px] mt-0.5 truncate">
                {p.buyer_name} · {tLicense(p.license_type)}
              </p>
              <p className="text-[#CBD5E1] text-[10px] mt-0.5">{p.time}</p>
            </div>
            <p className="text-[13px] font-bold text-[#0F172A] flex-shrink-0">{ta("common.currencyAmount", { amount: p.amount })}</p>
          </div>
        ))}
      </div>
    </div>
  );
});

const AdminDashboard = () => {
  const { ta, tIssue } = useAdminT();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  const brand = user?.brand_color || ADMIN_BRAND;
  const brandShadow = adminBrandShadow(brand);
  const displayName = user?.display_name || user?.username || ta("common.adminFallback");

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    axiosInstance.get("/admin/dashboard/stats")
      .then((r) => { if (isMounted) setStats(r.data); })
      .catch(() => toast.error(ta("dashboard.toast.loadFailed")))
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [ta]);

  const handleNavigate = useCallback((path) => navigate(path), [navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div
          className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: brand }}
        />
      </div>
    );
  }

  const kpis = [
    {
      label: ta("dashboard.kpis.totalUsers"),
      value: stats?.stat_cards?.total_users?.value ?? 0,
      change: stats?.stat_cards?.total_users?.growth != null ? `${stats.stat_cards.total_users.growth}%` : null,
      icon: <Users size={20} className="text-white" />,
      path: "/admin/users",
    },
    {
      label: ta("dashboard.kpis.liveListings"),
      value: stats?.user_state?.listings_live ?? 0,
      icon: <Briefcase size={20} className="text-white" />,
      path: "/admin/marketplace",
    },
    {
      label: ta("dashboard.kpis.failedAiPages"),
      value: stats?.stat_cards?.failed_ai?.value ?? stats?.user_state?.failed_ai_pages ?? 0,
      icon: <Cpu size={20} className="text-white" />,
      path: "/admin/ai-queue?status=failed",
    },
    {
      label: ta("dashboard.kpis.monthlyPurchases"),
      value: ta("common.currencyAmount", { amount: stats?.user_state?.earnings_month ?? 0 }),
      change: stats?.stat_cards?.sales?.growth != null ? `${stats.stat_cards.sales.growth}%` : null,
      icon: <ShoppingCart size={20} className="text-white" />,
      path: "/admin/sales",
    },
  ];

  const quickActions = [
    { to: "/admin/ai-queue?status=failed", Icon: Cpu, titleKey: "dashboard.quickActions.aiQueue", subKey: "dashboard.quickActions.aiQueueSub" },
    { to: "/admin/sketchbooks?status=hidden", Icon: BookOpen, titleKey: "dashboard.quickActions.hiddenContent", subKey: "dashboard.quickActions.hiddenContentSub" },
    { to: "/admin/sales", Icon: DollarSign, titleKey: "dashboard.quickActions.salesLedger", subKey: "dashboard.quickActions.salesLedgerSub" },
    { to: "/admin/comments", Icon: MessageSquare, titleKey: "dashboard.quickActions.comments", subKey: "dashboard.quickActions.commentsSub" },
  ];

  const internalTools = [
    { icon: ShieldCheck, titleKey: "dashboard.internalTools.moderationRules", to: "/admin/settings" },
    { icon: DollarSign, titleKey: "dashboard.internalTools.pricingConfig", to: "/admin/marketplace-fees" },
    { icon: MessageSquare, titleKey: "dashboard.internalTools.reportLogs", to: "/admin/comments" },
    { icon: Cpu, titleKey: "dashboard.internalTools.aiDebugger", to: "/admin/ai-queue" },
  ];

  return (
    <>
      <div className="flex items-start justify-between mb-6 md:mb-8 gap-3">
        <div>
          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
            {ta("dashboard.welcome", { name: displayName })}
          </h2>
          <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-1 hidden sm:block max-w-xl">
            {ta("dashboard.subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/ai-queue?status=failed")}
          className="flex items-center gap-2 px-3 md:px-5 py-2 md:py-2.5 text-white font-bold text-[12px] md:text-[13px] rounded-xl transition-all flex-shrink-0 hover:opacity-90"
          style={{ backgroundColor: brand, boxShadow: brandShadow }}
        >
          <Cpu size={14} />
          {ta("dashboard.openAiQueue")}
        </button>
      </div>

      <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-[12px] text-indigo-900">
        <strong>{ta("dashboard.autoPublish.title")}</strong> {ta("dashboard.autoPublish.body")}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-8">
        {kpis.map((kpi) => (
          <button key={kpi.label} type="button" onClick={() => handleNavigate(kpi.path)} className="text-left">
            <DashboardStatCard
              icon={kpi.icon}
              label={kpi.label}
              value={kpi.value}
              change={kpi.change}
              brand={brand}
            />
          </button>
        ))}
      </div>

      <div className="mb-6 md:mb-8">
        <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-3 md:mb-4">{ta("dashboard.quickActions.title")}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {quickActions.map(({ to, Icon, titleKey, subKey }) => (
            <button
              key={titleKey}
              type="button"
              onClick={() => navigate(to)}
              className="text-left w-full"
            >
              <div
                className="flex items-center gap-3 md:gap-4 bg-white border border-gray-100 rounded-2xl px-3 md:px-5 py-3 md:py-4 transition-all group"
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = brand;
                  e.currentTarget.style.boxShadow = `0 4px 12px ${brand}15`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "";
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <div
                  className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: brand, boxShadow: brandShadow }}
                >
                  <Icon size={16} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F172A] text-[13px] md:text-[14px]">{ta(titleKey)}</p>
                  <p className="text-[#8895A6] text-[10px] md:text-[11px] hidden sm:block truncate">{ta(subKey)}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 md:gap-6">
        <div className="space-y-4 md:space-y-6">
          <ActionQueue counts={stats?.action_queue} navigate={handleNavigate} brand={brand} />

          <div className={adminCardClass}>
            <div className="flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-[#0F172A] text-[14px] md:text-[15px]">{ta("dashboard.actionQueue.title")}</h3>
                <p className="text-[11px] text-[#8895A6] mt-0.5">{ta("dashboard.actionQueue.subtitle")}</p>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate("/admin/sketchbooks")}
                className="text-[11px] font-semibold hover:underline flex items-center gap-1"
                style={{ color: brand }}
              >
                {ta("dashboard.actionQueue.fullQueue")} <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-gray-50">
              {(stats?.recent_sketchbooks ?? []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2">
                  <BookOpen size={24} className="text-gray-200" />
                  <p className="text-[12px] text-[#8895A6]">{ta("dashboard.actionQueue.allClear")}</p>
                </div>
              ) : stats.recent_sketchbooks.map((sb) => (
                <div
                  key={sb.id}
                  className="flex items-start gap-3 px-4 md:px-5 py-3 md:py-4 cursor-pointer hover:bg-gray-50 transition-colors group"
                  onClick={() => handleNavigate(`/admin/sketchbooks/${sb.id}`)}
                >
                  <AdminAvatar src={sb.avatar} name={sb.username} size={40} radius="rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px] truncate group-hover:opacity-80">
                      {sb.title}
                    </p>
                    <p className="text-[#8895A6] text-[10px] md:text-[11px] mt-0.5">@{sb.username} · {sb.time}</p>
                    <span className="inline-block mt-1 text-[10px] font-semibold text-[#8895A6] bg-gray-100 px-2 py-0.5 rounded-lg">
                      {tIssue(sb)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="p-2 text-white rounded-xl flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: brand, boxShadow: brandShadow }}
                  >
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 md:space-y-6">
          <RecentPurchases purchases={stats?.recent_purchases} navigate={handleNavigate} brand={brand} />

          <div className={adminCardClass}>
            <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100">
              <h3 className="font-bold text-[#0F172A] text-[14px] md:text-[15px]">{ta("dashboard.internalTools.title")}</h3>
            </div>
            <div className="p-2">
              {internalTools.map(({ icon: Icon, titleKey, to }) => (
                <button
                  key={titleKey}
                  type="button"
                  onClick={() => handleNavigate(to)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[#8895A6] hover:bg-gray-50 hover:text-[#0F172A] transition-all group"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={16} className="text-[#CBD5E1] group-hover:text-[#8895A6]" />
                    <span className="text-[13px] font-semibold">{ta(titleKey)}</span>
                  </span>
                  <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
