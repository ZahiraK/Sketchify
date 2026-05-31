import React, { useState, useEffect } from "react";
import { ArrowLeft, TrendingUp, TrendingDown, ShoppingBag, DollarSign, BarChart2, RefreshCw, ChevronLeft, ChevronRight, Wallet, Mail, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import axiosInstance from "../../api/axios";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import CustomDropdown from "../../components/ArtistStudio/CustomDropdown";
import { formatCurrency } from "../../utils/currency";

const StatusBadge = ({ status }) => {
  const config = {
    completed: { label: "Completed", classes: "bg-green-50 text-green-600" },
    pending:   { label: "Pending",   classes: "bg-yellow-50 text-yellow-600" },
    refunded:  { label: "Refunded",  classes: "bg-red-50 text-red-500"      },
    failed:    { label: "Failed",    classes: "bg-gray-50 text-gray-500"    },
  };
  const cfg = config[status] ?? config.failed;
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cfg.classes}`}>
      {cfg.label}
    </span>
  );
};

const LicenseBadge = ({ type }) => (
  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
    type === "commercial" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
  }`}>
    {type || "personal"}
  </span>
);

const KpiCard = ({ icon, label, value, change, positive, sub, brand }) => {
  const isUp = positive ?? (parseFloat(change) >= 0);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: brand, boxShadow: `0 4px 12px ${brand}40` }}
        >
          {icon}
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${isUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
            {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-[#8895A6] text-[12px] font-medium mb-1">{label}</p>
        <p className="text-[#0F172A] text-[22px] md:text-[24px] font-bold tracking-tight">{value}</p>
        {sub && <p className="text-[#8895A6] text-[11px] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

const SalesPage = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();
  const user     = useSelector((state) => state.auth?.user);
  const feePct   = user?.account_plan === "premium" ? 15 : 20;

  const [kpis, setKpis]               = useState(null);
  const [wallet, setWallet]           = useState(null);
  const [chartData, setChartData]     = useState([]);
  const [topBooks, setTopBooks]       = useState([]);
  const [purchases, setPurchases]     = useState([]);
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading]         = useState(true);
  const [listLoading, setListLoading] = useState(false);

  const [chartType, setChartType]       = useState("bar");
  const [year, setYear]                 = useState(new Date().getFullYear());
  const [filterStatus, setFilterStatus] = useState("");
  const [filterMonth, setFilterMonth]   = useState("");
  const [page, setPage]                 = useState(1);
  const [requestingPayout, setRequestingPayout] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/artist/sales", { params: { year } });
        setKpis(res.data.kpis);
        setWallet(res.data.wallet);
        setChartData(res.data.chart.data);
        setTopBooks(res.data.top_sketchbooks);
      } catch {
        toast.error("Failed to load sales data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [year]);

  const handleRequestPayout = async () => {
    if (!wallet?.payout_email) {
      toast.error("Add a payout email in Settings → Account first.");
      navigate("/artist/settings");
      return;
    }
    setRequestingPayout(true);
    try {
      const res = await axiosInstance.post("/artist/payouts/request");
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit payout request");
    } finally {
      setRequestingPayout(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      setListLoading(true);
      try {
        const params = { page, year };
        if (filterStatus) params.status = filterStatus;
        if (filterMonth)  params.month  = filterMonth;
        const res = await axiosInstance.get("/artist/sales/transactions", { params });
        setPurchases(res.data.data);
        setPagination({
          current_page: res.data.current_page,
          last_page:    res.data.last_page,
          total:        res.data.total,
        });
      } catch {
        toast.error("Failed to load purchases");
      } finally {
        setListLoading(false);
      }
    };
    load();
  }, [page, year, filterStatus, filterMonth]);

  useEffect(() => { setPage(1); }, [filterStatus, filterMonth, year]);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 3 }, (_, i) => ({
    label: String(currentYear - i),
    value: String(currentYear - i),
  }));

  const monthOptions = [
    { label: "All Months", value: "" },
    ...["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
      .map((m, i) => ({ label: m, value: String(i + 1) })),
  ];

  const statusOptions = [
    { label: "All Status",  value: ""          },
    { label: "Completed",   value: "completed" },
    { label: "Pending",     value: "pending"   },
    { label: "Refunded",    value: "refunded"  },
    { label: "Failed",      value: "failed"    },
  ];

  const totalPurchases = kpis?.total_purchases ?? kpis?.total_transactions;

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-6xl mx-auto w-full">

      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/artist/dashboard")}
            className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">
              Sales
            </h2>
            <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5 hidden sm:block max-w-xl">
              Purchases of download + license packages. Reading your sketchbooks online stays free for everyone.
            </p>
          </div>
        </div>
        <CustomDropdown
          options={yearOptions}
          value={String(year)}
          onChange={(v) => setYear(Number(v))}
          brand={brand}
          variant="field"
          className="w-28"
        />
      </div>

      <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-[12px] text-indigo-900">
        Buyers pay for <strong>PDF/ZIP downloads</strong> and a <strong>personal or commercial license</strong>.
        Your share is credited to your wallet after the {feePct}% platform fee ({user?.account_plan === "premium" ? "Pro" : "free plan"}).
      </div>

      {/* Wallet */}
      <div className="mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            >
              <Wallet size={22} className="text-white" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8895A6]">Wallet balance</p>
              <p className="text-[28px] md:text-[32px] font-bold text-[#0F172A] tracking-tight mt-0.5">
                {loading ? "—" : formatCurrency(wallet?.balance ?? 0)}
              </p>
              <p className="text-[12px] text-[#64748B] mt-1 flex items-center gap-1.5">
                <Mail size={13} className="shrink-0" />
                {wallet?.payout_email ? (
                  <>Payouts sent to <span className="font-semibold text-[#0F172A]">{wallet.payout_email}</span></>
                ) : (
                  <span className="text-amber-700">No payout email — add one in Settings → Account</span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            {!wallet?.payout_email && (
              <button
                type="button"
                onClick={() => navigate("/artist/settings?tab=account")}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-[12px] font-bold text-[#475569] hover:bg-gray-50"
              >
                Add payout email
              </button>
            )}
            <button
              type="button"
              onClick={handleRequestPayout}
              disabled={requestingPayout || loading || !wallet?.can_request}
              className="px-5 py-2.5 rounded-xl text-white text-[12px] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: brand }}
            >
              {requestingPayout ? <Loader2 size={14} className="animate-spin" /> : null}
              Request payout
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[#94A3B8] mt-4 pt-4 border-t border-gray-100 leading-relaxed">
          Sales credit your wallet instantly. Request a payout when you&apos;re ready — our team processes withdrawals manually, typically within 7 business days.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-8">
        <KpiCard
          icon={<DollarSign size={20} className="text-white" />}
          label="Total Earnings"
          value={loading ? "—" : formatCurrency(kpis?.total_revenue ?? 0)}
          sub="Your share after fees"
          brand={brand}
        />
        <KpiCard
          icon={<TrendingUp size={20} className="text-white" />}
          label="Earnings This Month"
          value={loading ? "—" : formatCurrency(kpis?.this_month ?? 0)}
          change={kpis?.month_change}
          positive={kpis?.month_change >= 0}
          sub={`vs ${formatCurrency(kpis?.last_month ?? 0)} last month`}
          brand={brand}
        />
        <KpiCard
          icon={<ShoppingBag size={20} className="text-white" />}
          label="Total Purchases"
          value={loading ? "—" : totalPurchases ?? 0}
          sub="Completed download sales"
          brand={brand}
        />
        <KpiCard
          icon={<RefreshCw size={20} className="text-white" />}
          label="Platform Fees Paid"
          value={loading ? "—" : formatCurrency(kpis?.total_commission ?? 0)}
          sub={`${feePct}% per purchase`}
          brand={brand}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5 mb-6 md:mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-bold text-[#0F172A]">Monthly Earnings</h3>
              <p className="text-[11px] text-[#8895A6] mt-0.5">{year} vs {year - 1} · USD</p>
            </div>
            <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setChartType("bar")}
                className="p-2 transition-colors"
                style={chartType === "bar" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
              >
                <BarChart2 size={14} />
              </button>
              <button
                onClick={() => setChartType("line")}
                className="p-2 transition-colors"
                style={chartType === "line" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
              >
                <TrendingUp size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: brand }} />
              <span className="text-[11px] text-[#8895A6] font-medium">{year}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-gray-300" />
              <span className="text-[11px] text-[#8895A6] font-medium">{year - 1}</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            {chartType === "bar" ? (
              <BarChart data={chartData} barSize={12} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "11px" }}
                  cursor={{ fill: "#F8FAFC" }}
                  formatter={(val) => [formatCurrency(val), "Earnings"]}
                />
                <Bar dataKey="current_year" name={String(year)} fill={`${brand}CC`} radius={[4, 4, 0, 0]} />
                <Bar dataKey="previous_year" name={String(year - 1)} fill="#E2E8F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#8895A6" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "11px" }}
                  formatter={(val) => [formatCurrency(val), "Earnings"]}
                />
                <Line dataKey="current_year" name={String(year)} stroke={brand} strokeWidth={2.5} dot={{ fill: brand, r: 3 }} />
                <Line dataKey="previous_year" name={String(year - 1)} stroke="#CBD5E1" strokeWidth={2} dot={{ fill: "#CBD5E1", r: 3 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="text-[15px] font-bold text-[#0F172A] mb-4">Top Sketchbooks</h3>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : topBooks.length === 0 ? (
            <p className="text-[13px] text-[#8895A6] text-center py-8">No purchases yet</p>
          ) : (
            <div className="space-y-3">
              {topBooks.map((book, i) => (
                <div
                  key={book.sketchbook_id}
                  className="flex items-center gap-3 cursor-pointer group"
                  onClick={() => navigate(`/artist/sketchbooks/${book.sketchbook_id}`)}
                >
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: i === 0 ? "#F59E0B" : i === 1 ? "#9CA3AF" : i === 2 ? "#B45309" : brand }}
                  >
                    {i + 1}
                  </span>
                  <div className="w-9 h-11 rounded-lg overflow-hidden flex-shrink-0">
                    {book.cover?.image
                      ? <img src={book.cover.image} alt={book.title} className="w-full h-full object-cover" />
                      : <div className="w-full h-full" style={{ backgroundColor: book.cover?.color }} />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-[#0F172A] truncate group-hover:text-indigo-600 transition-colors">
                      {book.title}
                    </p>
                    <p className="text-[10px] text-[#8895A6]">{book.sales_count} purchase{book.sales_count !== 1 ? "s" : ""}</p>
                  </div>
                  <span className="text-[12px] font-bold flex-shrink-0" style={{ color: brand }}>
                    {formatCurrency(book.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-[15px] font-bold text-[#0F172A]">Purchases</h3>
            {!listLoading && (
              <p className="text-[11px] text-[#8895A6] mt-0.5">{pagination.total} total · download + license sales</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <CustomDropdown options={monthOptions} value={filterMonth} onChange={setFilterMonth} brand={brand} variant="field" className="w-32" />
            <CustomDropdown options={statusOptions} value={filterStatus} onChange={setFilterStatus} brand={brand} variant="field" className="w-32" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px]">
            <thead>
              <tr className="border-b border-gray-100">
                {["Date", "Sketchbook", "Buyer", "License", "Paid", "Your Share", "Platform Fee", "Status"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-[#8895A6] uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {listLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-[#8895A6] text-[13px]">
                    No purchases yet. List a sketchbook from My Listings to start selling downloads.
                  </td>
                </tr>
              ) : (
                purchases.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-[12px] font-medium text-[#0F172A]">{tx.created_at}</p>
                      <p className="text-[10px] text-[#8895A6]">{tx.created_at_diff}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-10 rounded-lg overflow-hidden flex-shrink-0">
                          {tx.sketchbook.cover?.image
                            ? <img src={tx.sketchbook.cover.image} alt={tx.sketchbook.title} className="w-full h-full object-cover" />
                            : <div className="w-full h-full" style={{ backgroundColor: tx.sketchbook.cover?.color }} />
                          }
                        </div>
                        <span
                          className="text-[12px] font-semibold cursor-pointer hover:underline max-w-[120px] truncate"
                          onClick={() => navigate(`/artist/sketchbooks/${tx.sketchbook.id}`)}
                          style={{ color: brand }}
                        >
                          {tx.sketchbook.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                          {tx.buyer.avatar
                            ? <img src={tx.buyer.avatar} alt={tx.buyer.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-[9px] font-bold text-gray-500">
                                {tx.buyer.name?.[0]?.toUpperCase()}
                              </div>
                          }
                        </div>
                        <span className="text-[12px] text-[#0F172A] truncate max-w-[100px]">{tx.buyer.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <LicenseBadge type={tx.license_type} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[12px] font-semibold text-[#0F172A]">{formatCurrency(tx.amount_total)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[12px] font-bold" style={{ color: brand }}>{formatCurrency(tx.amount_artist)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[12px] text-gray-500">{formatCurrency(tx.amount_platform)}</span>
                      {tx.platform_fee_pct != null && (
                        <span className="block text-[10px] text-[#8895A6]">{tx.platform_fee_pct}%</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={tx.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-[12px] text-[#8895A6]">
              Page {pagination.current_page} of {pagination.last_page}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-[#8895A6] disabled:opacity-40 hover:border-gray-300 transition-all"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: pagination.last_page }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === pagination.last_page || Math.abs(p - page) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "..." ? (
                    <span key={`d-${i}`} className="text-[#8895A6] text-[12px] px-1">...</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[12px] font-semibold border transition-all"
                      style={
                        page === p
                          ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                          : { color: "#8895A6", borderColor: "#E5E7EB" }
                      }
                    >
                      {p}
                    </button>
                  )
                )
              }
              <button
                onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                disabled={page === pagination.last_page}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-[#8895A6] disabled:opacity-40 hover:border-gray-300 transition-all"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default SalesPage;
