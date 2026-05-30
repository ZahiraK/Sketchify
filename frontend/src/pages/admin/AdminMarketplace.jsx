import React, { useState, useEffect, useCallback } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import axiosInstance from '../../api/axios';
import useDebounce from '../../hooks/useDebounce';
import { ShoppingBag, TrendingUp, DollarSign, Search, ChevronLeft, ChevronRight, Zap, X } from 'lucide-react';
import AdminAvatar from '../../components/admin/AdminAvatar';


const AdminMarketplace = () => {
  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/marketplace', {
        params: {
          search:    debouncedSearch || undefined,
          price_min: priceMin  || undefined,
          price_max: priceMax  || undefined,
          page,
        },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [debouncedSearch, priceMin, priceMax, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const hasFilter = search || priceMin || priceMax;
  const reset = () => { setSearch(''); setPriceMin(''); setPriceMax(''); setPage(1); };

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">Marketplace</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">Active listings — buyers get PDF/ZIP download + license; reading stays free.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-7">
        <SummaryCard icon={<ShoppingBag size={20} />} label="Total Listings" value={summary.total_listings} color={P} />
        <SummaryCard icon={<TrendingUp size={20} />}  label="Total Sales"    value={summary.total_sales}    color="#8B5CF6" />
        <SummaryCard icon={<DollarSign size={20} />}  label="Total Revenue"  value={summary.total_revenue}  color="#10B981" />
      </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-5 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search: title OR artist name */}
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text" value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by title or artist name…"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
              />
            </div>

            {/* Price range */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-gray-400 font-medium whitespace-nowrap">Price (MAD)</span>
              <input
                type="number" value={priceMin} min="0"
                onChange={(e) => { setPriceMin(e.target.value); setPage(1); }}
                placeholder="Min"
                className="w-20 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
              />
              <span className="text-gray-300 font-medium">—</span>
              <input
                type="number" value={priceMax} min="0"
                onChange={(e) => { setPriceMax(e.target.value); setPage(1); }}
                placeholder="Max"
                className="w-20 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
              />
            </div>

            {hasFilter && (
              <button onClick={reset} className="flex items-center gap-1.5 text-xs text-red-400 font-bold hover:text-red-600 transition-colors ml-auto">
                <X size={13} /> Reset
              </button>
            )}
          </div>

          {hasFilter && (
            <p className="text-xs text-gray-400">
              Showing {total} result{total !== 1 ? 's' : ''}
              {search ? ` for "${search}"` : ''}
              {(priceMin || priceMax) ? ` · ${priceMin || '0'} – ${priceMax || '∞'} MAD` : ''}
            </p>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Sketchbook', 'Artist', 'Personal', 'Commercial', 'Sales', 'Review', 'Visibility', 'Boosted', 'Listed'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-16 text-gray-400 text-sm">Loading…</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-16 text-gray-400 text-sm">No listings found.</td></tr>
              ) : data.map((sb) => (
                <tr key={sb.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center" style={{ background: sb.cover_color || P }}>
                        {sb.cover_image
                          ? <img src={sb.cover_image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                          : <span className="text-white font-black text-sm">{sb.title?.[0]?.toUpperCase()}</span>}
                      </div>
                      <p className="text-sm font-bold text-gray-900 max-w-[150px] truncate">{sb.title}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <AdminAvatar src={sb.user?.avatar_url} name={sb.user?.username} size={28} />
                      <span className="text-sm text-gray-600">@{sb.user?.username}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">
                    {sb.price_personal != null ? `${Number(sb.price_personal).toFixed(0)} MAD` : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">
                    {sb.price_commercial != null ? `${Number(sb.price_commercial).toFixed(0)} MAD` : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-700">{sb.total_sales ?? 0}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                      sb.review_status === 'approved' ? 'bg-emerald-50 text-emerald-600'
                      : sb.review_status === 'rejected' ? 'bg-red-50 text-red-500'
                      : 'bg-amber-50 text-amber-600'
                    }`}>
                      {sb.review_status || 'pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${sb.visibility === 'public' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                      {sb.visibility}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {sb.boosted
                      ? <span className="flex items-center gap-1 text-amber-500 text-[11px] font-bold"><Zap size={13} />Boosted</span>
                      : <span className="text-gray-300 text-[11px]">—</span>}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">{sb.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {lastPage > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
              <p className="text-xs text-gray-400">{total} listings total</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30">
                  <ChevronLeft size={16} className="text-gray-500" />
                </button>
                <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
                <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30">
                  <ChevronRight size={16} className="text-gray-500" />
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0"
      style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-xl font-black text-gray-900">{value ?? '—'}</p>
    </div>
  </div>
);

export default AdminMarketplace;
