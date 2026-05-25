import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Users,
  ShoppingBag,
  Wallet,
  Plus,
  Tag,
  MoreVertical,
  ShoppingCart,
  Cpu,
  UserPlus,
  Bell,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Link, useNavigate } from "react-router-dom";
import { useStudio } from "./ArtistStudio";
import axiosInstance from "../../api/axios";
import { useSelector } from "react-redux";
import DashboardStatCard from "../../components/ArtistStudio/DashboardStatCard";

// ── Activity icon config ──────────────────────────────────────────────────────
const ACTIVITY_CONFIG = {
  sale_success: {
    icon: <ShoppingCart size={15} className="text-green-600" />,
    bg: "bg-green-50",
    label: "New Sale",
  },
  new_message: {
    icon: <Bell size={15} className="text-blue-500" />,
    bg: "bg-blue-50",
    label: "New Message",
  },
  sketchbook_like: {
    icon: <BookOpen size={15} className="text-pink-500" />,
    bg: "bg-pink-50",
    label: "New Like",
  },
  new_follower: {
    icon: <UserPlus size={15} className="text-orange-500" />,
    bg: "bg-orange-50",
    label: "New Follower",
  },
  sketchbook_update: {
    icon: <BookOpen size={15} className="text-blue-500" />,
    bg: "bg-blue-50",
    label: "Sketchbook Update",
  },
  system_alert: {
    icon: <Bell size={15} className="text-gray-400" />,
    bg: "bg-gray-50",
    label: "System Alert",
  },
  ai_complete: {
    icon: <Cpu size={15} />,
    bg: "",
    label: "AI Processing Complete",
  },
};

// ── Component ─────────────────────────────────────────────────────────────────
const ArtistDashboard = ({ brand = "#6366F1" }) => {
  const user = useSelector((state) => state.auth?.user);
  const navigate = useNavigate();
  const { openNotifications } = useStudio();

  // ── State — all start empty/zero, no fake data ───────────────────────────
  const [stats, setStats] = useState(null); // null = loading
  const [chartData, setChartData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [storage, setStorage] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  const displayName = user?.display_name || user?.username || "Artist";
  const brandShadow = `0 4px 14px ${brand}40`;
  const brandLight = `${brand}12`;

  // Real storage from Redux user object
  const storageUsedGb = storage?.used ?? 0;
  const storageLimitGb = storage?.limit ?? 0.5;
  const storagePercent = storage?.percent ?? 0;

  // ── Fetch dashboard stats (KPI cards + storage) ─────────────────────────
  useEffect(() => {
    const load = async () => {
      setStatsLoading(true);
      try {
        const res = await axiosInstance.get("/artist/dashboard/stats");
        setStats(res.data.stats);
        if (res.data.storage) setStorage(res.data.storage);
      } catch {
        setStats({
          total_sketchbooks: 0,
          followers: "0",
          monthly_sales: "0.00",
          wallet_balance: "0.00",
        });
      } finally {
        setStatsLoading(false);
      }
    };
    load();
  }, []);

  // ── Fetch real chart data from sales API ─────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setChartLoading(true);
      try {
        const res = await axiosInstance.get("/artist/sales", {
          params: { year: new Date().getFullYear() },
        });
        // API returns { data: [{ month, current_year, previous_year }] }
        // Map to { month, sales } for the bar chart
        const mapped = (res.data.chart?.data ?? []).map((d) => ({
          month: d.month,
          sales: d.current_year ?? 0,
        }));
        setChartData(mapped);
      } catch {
        setChartData([]); // empty chart — never fake data
      } finally {
        setChartLoading(false);
      }
    };
    load();
  }, []);

  // ── Fetch real notifications for Recent Activity ──────────────────────────
  useEffect(() => {
    const load = async () => {
      setActivitiesLoading(true);
      try {
        const res = await axiosInstance.get("/artist/notifications");
        const list = res.data.data ?? [];
        setActivities(
          list.slice(0, 4).map((n) => ({
            type: n.type,
            title: n.title,
            subtitle: n.subtitle,
            time: n.created_at_human,
            is_read: n.is_read,
          })),
        );
      } catch {
        setActivities([]);
      } finally {
        setActivitiesLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto min-w-0">
        {/* Welcome + primary CTA */}
        <div className="flex items-start justify-between mb-6 md:mb-8 gap-3">
          <div>
            <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
              Welcome Back {displayName}
            </h2>
            <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-1 hidden sm:block max-w-xl">
              Your studio at a glance — followers, earnings from download sales, and wallet balance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/artist/marketplace?openList=1")}
            className="flex items-center gap-2 px-3 md:px-5 py-2 md:py-2.5 text-white font-bold text-[12px] md:text-[13px] rounded-xl transition-all flex-shrink-0 hover:opacity-90"
            style={{ backgroundColor: brand, boxShadow: brandShadow }}
          >
            <Tag size={14} />
            List on Marketplace
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-[12px] text-indigo-900">
          <strong>Marketplace model:</strong> fans read your sketchbooks free online. Purchases are for{" "}
          <strong>PDF/ZIP downloads + license</strong> — track earnings in Sales or My Listings.
        </div>

        {/* ── KPI Stat Cards ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-8">
          <button
            type="button"
            onClick={() => navigate("/artist/sketchbooks")}
            className="text-left"
          >
            <DashboardStatCard
              icon={<BookOpen size={20} className="text-white" />}
              label="Total Sketchbook"
              value={statsLoading ? "—" : (stats?.total_sketchbooks ?? 0)}
              brand={brand}
            />
          </button>
          <button
            type="button"
            onClick={() =>
              user?.username && navigate(`/artist/profile/${user.username}`)
            }
            className="text-left"
          >
            <DashboardStatCard
              icon={<Users size={20} className="text-white" />}
              label="Followers"
              value={statsLoading ? "—" : (stats?.followers ?? "0")}
              brand={brand}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/artist/sales")}
            className="text-left"
          >
            <DashboardStatCard
              icon={<ShoppingBag size={20} className="text-white" />}
              label="Monthly Earnings"
              value={statsLoading ? "—" : `${stats?.monthly_sales ?? "0.00"} MAD`}
              brand={brand}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate("/artist/sales")}
            className="text-left"
          >
            <DashboardStatCard
              icon={<Wallet size={20} className="text-white" />}
              label="Wallet Balance"
              value={
                statsLoading ? "—" : `${stats?.wallet_balance ?? "0.00"} MAD`
              }
              brand={brand}
            />
          </button>
        </div>

        {/* ── Storage bar — mobile only ────────────────────────────────────── */}
        <div
          className="md:hidden rounded-2xl p-4 mb-6"
          style={{ backgroundColor: brandLight }}
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] font-bold text-[#0F172A]">Storage</p>
            <p className="text-[11px] text-[#8895A6] font-medium">
              {storageUsedGb} GB / {storageLimitGb} GB
            </p>
          </div>
          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${storagePercent}%`,
                backgroundColor: storagePercent > 80 ? "#EF4444" : brand,
              }}
            />
          </div>
          <p className="text-[10px] text-[#8895A6] mt-1">
            {storagePercent}% used
          </p>
        </div>

        {/* ── Quick Actions ────────────────────────────────────────────────── */}
        <div className="mb-6 md:mb-0">
          <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-3 md:mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              {
                to: "/artist/sketchbooks/create",
                Icon: Plus,
                title: "New Sketchbook",
                sub: "Create a collection",
              },
              {
                to: "/artist/marketplace?openList=1",
                Icon: Tag,
                title: "List for Sale",
                sub: "Add a marketplace listing",
              },
              {
                to: "/artist/sales",
                Icon: TrendingUp,
                title: "Sales & Earnings",
                sub: "Track downloads sold",
              },
              {
                to: "/artist/sketchbooks",
                Icon: BookOpen,
                title: "My Sketchbooks",
                sub: "Manage your work",
              },
            ].map(({ to, Icon, title, sub }) => {
              const inner = (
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
                    <p className="font-bold text-[#0F172A] text-[13px] md:text-[14px]">
                      {title}
                    </p>
                    <p className="text-[#8895A6] text-[10px] md:text-[11px] hidden sm:block truncate">
                      {sub}
                    </p>
                  </div>
                </div>
              );
              return to ? (
                <Link key={title} to={to}>
                  {inner}
                </Link>
              ) : (
                <button key={title} className="text-left w-full">
                  {inner}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Chart + Recent Activity ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 md:gap-6 mt-6">
          {/* Bar Chart — real data */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[13px] font-bold text-[#0F172A]">
                Monthly Earnings
              </span>
              <button
                onClick={() => navigate("/artist/sales")}
                className="text-[11px] font-semibold hover:underline"
                style={{ color: brand }}
              >
                MORE
              </button>
            </div>
            <div className="flex gap-1 mb-4 md:mb-5">
              <div
                className="h-[3px] w-8 rounded-full"
                style={{ backgroundColor: brand }}
              />
              <div className="h-[3px] w-8 bg-[#10B981] rounded-full" />
            </div>

            {chartLoading ? (
              <div className="h-[200px] md:h-[280px] flex items-center justify-center">
                <div
                  className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: brand }}
                />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-[200px] md:h-[280px] flex flex-col items-center justify-center text-[#8895A6] gap-2">
                <ShoppingBag size={28} className="opacity-30" />
                <p className="text-[12px]">No earnings data yet</p>
                <p className="text-[11px] opacity-70">
                  List a sketchbook to sell downloads — reading stays free
                </p>
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height={200}
                className="md:!h-[280px]"
              >
                <BarChart
                  data={chartData}
                  barSize={14}
                  margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#F1F5F9"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: "#8895A6" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#8895A6" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      fontSize: "11px",
                    }}
                    cursor={{ fill: "#F8FAFC" }}
                    formatter={(val) => [`${val} MAD`, "Earnings"]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                    formatter={() => String(new Date().getFullYear())}
                  />
                  <Bar
                    dataKey="sales"
                    fill={`${brand}CC`}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Recent Activity — real notifications */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between px-4 md:px-5 py-3 md:py-4 border-b border-gray-100">
              <h3 className="font-bold text-[#0F172A] text-[14px] md:text-[15px]">
                Recent Activity
              </h3>
              <button
                type="button"
                onClick={openNotifications}
                className="text-[#8895A6] hover:text-[#0F172A] transition-colors"
                aria-label="Open notifications"
              >
                <MoreVertical size={16} />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-gray-50 flex-1 overflow-y-auto">
              {activitiesLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 px-4 md:px-5 py-3 md:py-4 animate-pulse"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-100 rounded w-2/3" />
                      <div className="h-2 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                ))
              ) : activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2">
                  <Bell size={24} className="text-gray-200" />
                  <p className="text-[12px] text-[#8895A6]">No activity yet</p>
                  <p className="text-[11px] text-[#CBD5E1]">
                    Purchases, follows and likes will appear here
                  </p>
                </div>
              ) : (
                activities.map((activity, i) => {
                  const cfg =
                    ACTIVITY_CONFIG[activity.type] ??
                    ACTIVITY_CONFIG.sketchbook_update;
                  const iconStyle =
                    activity.type === "ai_complete" ? { color: brand } : {};
                  return (
                    <div
                      key={i}
                      className="flex items-start gap-3 px-4 md:px-5 py-3 md:py-4"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.bg}`}
                        style={
                          activity.type === "ai_complete"
                            ? { backgroundColor: brandLight }
                            : {}
                        }
                      >
                        <span style={iconStyle}>{cfg.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px]">
                          {activity.title || cfg.label}
                        </p>
                        <p className="text-[#8895A6] text-[10px] md:text-[11px] mt-0.5 truncate">
                          {activity.subtitle}
                        </p>
                        <p className="text-[#CBD5E1] text-[10px] mt-0.5">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 md:p-4 border-t border-gray-100">
              <button
                onClick={openNotifications}
                className="w-full text-white font-bold text-[12px] md:text-[13px] py-2.5 md:py-3 rounded-xl transition-all"
                style={{ backgroundColor: brand, boxShadow: brandShadow }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                View All History
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default ArtistDashboard;
