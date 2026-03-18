import React, { useState, useEffect } from "react";
import {
  BookOpen, Users, ShoppingBag, Wallet,
  Plus, Upload, MoreVertical,
  ShoppingCart, Cpu, UserPlus, RefreshCw,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axios";
import { useSelector } from "react-redux";
import DashboardStatCard from "../../components/ArtistStudio/DashboardStatCard";

const CHART_DATA = [
  { month: "Jan", sales: 55 }, { month: "Feb", sales: 62 },
  { month: "Mrs", sales: 75 }, { month: "Avr", sales: 80 },
  { month: "May", sales: 68 }, { month: "Jun", sales: 38 },
  { month: "Jul", sales: 35 }, { month: "Aug", sales: 65 },
  { month: "Sep", sales: 40 }, { month: "Oct", sales: 78 },
  { month: "Nov", sales: 80 }, { month: "Dec", sales: 68 },
];

const ACTIVITY_CONFIG = {
  sale_success:      { icon: <ShoppingCart size={15} className="text-green-600" />,  bg: "bg-green-50",   label: "New Sale"               },
  ai_complete:       { icon: <Cpu          size={15} />,                              bg: "",              label: "AI Processing Complete" },
  new_follower:      { icon: <UserPlus     size={15} className="text-orange-500" />, bg: "bg-orange-50", label: "New Follower"            },
  sketchbook_update: { icon: <BookOpen     size={15} className="text-blue-500" />,   bg: "bg-blue-50",   label: "Sketchbook Update"      },
};

const NAV = [
  { label: "Dashboard",   icon: <BookOpen    size={16} />, to: "/artist/dashboard",   active: true  },
  { label: "Sketchbook",  icon: <BookOpen    size={16} />, to: "/artist/sketchbooks", active: false },
  { label: "Marketplace", icon: <ShoppingBag size={16} />, to: "#",                   active: false },
  { label: "AI Tools",    icon: <Cpu         size={16} />, to: "#",                   active: false },
  { label: "Settings",    icon: <RefreshCw   size={16} />, to: "#",                   active: false },
  { label: "Support",     icon: <Users       size={16} />, to: "#",                   active: false },
];

const ArtistDashboard = ({ brand = "#6366F1" }) => {
  const user = useSelector((state) => state.auth?.user);

  const [stats, setStats] = useState({
    total_sketchbooks: 24,
    followers: "15k",
    monthly_sales: "2000.00",
    wallet_balance: "500.00",
  });
  const [activities] = useState([
    { type: "sale_success",      subtitle: "Illustration Sketchbook"     },
    { type: "ai_complete",       subtitle: "12 Sketch • 24 hours ago"    },
    { type: "new_follower",      subtitle: "15+ Followers"               },
    { type: "sketchbook_update", subtitle: "Pen Sketchbook • 2 days ago" },
  ]);
  const [storage]  = useState({ used: 6.5, limit: 10 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/artist/dashboard/stats");
        if (res.data?.stats) setStats(res.data.stats);
      } catch { /* use mock */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const storagePercent = Math.min(Math.round((storage.used / storage.limit) * 100), 100);
  const displayName    = user?.display_name || user?.username || "Sara";
  const brandShadow    = `0 4px 14px ${brand}40`;
  const brandLight     = `${brand}12`;

  return (
    <div className="flex flex-1 min-h-0">

      {/* ── SIDEBAR — hidden on mobile, visible md+ ──────────────────────── */}
      <aside className="hidden md:flex w-[210px] bg-white border-r border-gray-100 flex-col py-6 px-3 shrink-0 sticky top-[73px] h-[calc(100vh-73px)]">
        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all"
              style={item.active ? { backgroundColor: brand, color: "#fff", boxShadow: brandShadow } : { color: "#8895A6" }}
              onMouseEnter={(e) => { if (!item.active) { e.currentTarget.style.backgroundColor = brandLight; e.currentTarget.style.color = brand; } }}
              onMouseLeave={(e) => { if (!item.active) { e.currentTarget.style.backgroundColor = ""; e.currentTarget.style.color = "#8895A6"; } }}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Storage bar */}
        <div className="rounded-xl p-4 mx-1" style={{ backgroundColor: brandLight }}>
          <p className="text-[12px] font-bold text-[#0F172A] mb-2">Storage</p>
          <div className="w-full h-2 bg-white rounded-full overflow-hidden mb-2">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${storagePercent}%`, backgroundColor: brand }} />
          </div>
          <p className="text-[11px] text-[#8895A6] font-medium">{storage.used} GB of {storage.limit} GB used</p>
        </div>
      </aside>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto min-w-0">

        {/* Welcome + Go Live */}
        <div className="flex items-start justify-between mb-6 md:mb-8 gap-3">
          <div>
            <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
              Welcome Back {displayName}
            </h2>
            <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-1 hidden sm:block">
              Here's an overview of your studio performance and latest activities.
            </p>
          </div>
          <button
            className="flex items-center gap-2 px-3 md:px-5 py-2 md:py-2.5 text-white font-bold text-[12px] md:text-[13px] rounded-xl transition-all flex-shrink-0"
            style={{ backgroundColor: brand, boxShadow: brandShadow }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <Upload size={14} />
            Go live
          </button>
        </div>

        {/* ── Stat Cards — 2 cols mobile, 4 cols desktop ─────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-8">
          <DashboardStatCard icon={<BookOpen    size={20} className="text-white" />} label="Total Sketchbook" value={loading ? "—" : stats.total_sketchbooks}           change="3.5 %"  positive={true}  brand={brand} />
          <DashboardStatCard icon={<Users       size={20} className="text-white" />} label="Followers"        value={loading ? "—" : stats.followers}                   change="12.0 %" positive={true}  brand={brand} />
          <DashboardStatCard icon={<ShoppingBag size={20} className="text-white" />} label="Monthly Sales"   value={loading ? "—" : `${stats.monthly_sales} MAD`}      change="13.5 %" positive={true}  brand={brand} />
          <DashboardStatCard icon={<Wallet      size={20} className="text-white" />} label="Wallet Balance"  value={loading ? "—" : `${stats.wallet_balance} MAD`}     change="-5.4 %" positive={false} brand={brand} />
        </div>

        {/* ── Storage bar — mobile only (sidebar hidden on mobile) ────────── */}
        <div className="md:hidden rounded-2xl p-4 mb-6" style={{ backgroundColor: brandLight }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] font-bold text-[#0F172A]">Storage</p>
            <p className="text-[11px] text-[#8895A6] font-medium">{storage.used} GB / {storage.limit} GB</p>
          </div>
          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${storagePercent}%`, backgroundColor: brand }} />
          </div>
        </div>

        {/* ── Quick Sketchbook ────────────────────────────────────────────── */}
        <div className="mb-6 md:mb-0">
          <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-3 md:mb-4">
            Quick Sketchbook
          </h3>
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {[
              { to: "/artist/sketchbooks/create", Icon: Plus,   title: "New Sketchbook", sub: "Start a new digital collection" },
              { to: null,                          Icon: Upload, title: "Upload Art",     sub: "Add new pieces to marketplace"  },
            ].map(({ to, Icon, title, sub }) => {
              const inner = (
                <div
                  className="flex items-center gap-3 md:gap-4 bg-white border border-gray-100 rounded-2xl px-3 md:px-5 py-3 md:py-4 transition-all group"
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = brand; e.currentTarget.style.boxShadow = `0 4px 12px ${brand}15`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = ""; e.currentTarget.style.boxShadow = ""; }}
                >
                  <div
                    className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: brand, boxShadow: brandShadow }}
                  >
                    <Icon size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[#0F172A] text-[13px] md:text-[14px]">{title}</p>
                    <p className="text-[#8895A6] text-[10px] md:text-[11px] hidden sm:block truncate">{sub}</p>
                  </div>
                </div>
              );
              return to
                ? <Link key={title} to={to}>{inner}</Link>
                : <button key={title} className="text-left">{inner}</button>;
            })}
          </div>
        </div>

        {/* ── Chart + Recent Activity ─────────────────────────────────────── */}
        {/* Desktop: side by side. Mobile: stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 md:gap-6 mt-6">

          {/* Bar Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[13px] font-bold text-[#0F172A]">Monthly Sales</span>
              <button className="text-[11px] font-semibold" style={{ color: brand }}>MORE</button>
            </div>
            <div className="flex gap-1 mb-4 md:mb-5">
              <div className="h-[3px] w-8 rounded-full" style={{ backgroundColor: brand }} />
              <div className="h-[3px] w-8 bg-[#10B981] rounded-full" />
            </div>
            {/* Shorter chart on mobile */}
            <ResponsiveContainer width="100%" height={200} className="md:!h-[280px]">
              <BarChart data={CHART_DATA} barSize={14} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "11px" }} cursor={{ fill: "#F1F5F9" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} formatter={() => "2026"} />
                <Bar dataKey="sales" fill={`${brand}99`} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b border-gray-100">
              <h3 className="font-bold text-[#0F172A] text-[14px] md:text-[15px]">Recent Activity</h3>
              <button className="text-[#8895A6] hover:text-[#0F172A] transition-colors">
                <MoreVertical size={16} />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-gray-50 flex-1 overflow-y-auto">
              {activities.map((activity, i) => {
                const cfg       = ACTIVITY_CONFIG[activity.type] ?? ACTIVITY_CONFIG.sketchbook_update;
                const iconStyle = activity.type === "ai_complete" ? { color: brand } : {};
                return (
                  <div key={i} className="flex items-start gap-3 px-4 md:px-5 py-3 md:py-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.bg}`}
                      style={activity.type === "ai_complete" ? { backgroundColor: brandLight } : {}}
                    >
                      <span style={iconStyle}>{cfg.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px]">{cfg.label}</p>
                      <p className="text-[#8895A6] text-[10px] md:text-[11px] mt-0.5 truncate">{activity.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 md:p-4 border-t border-gray-100">
              <button
                className="w-full text-white font-bold text-[12px] md:text-[13px] py-2.5 md:py-3 rounded-xl transition-all"
                style={{ backgroundColor: brand, boxShadow: brandShadow }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
                onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
              >
                View All History
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ArtistDashboard;