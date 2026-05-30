import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axiosInstance from '../../api/axios';
import { Search, BookOpen, Eye, EyeOff, Cpu, ChevronLeft, ChevronRight, Tag, SlidersHorizontal } from 'lucide-react';
import AdminAvatar from '../../components/admin/AdminAvatar';
import useDebounce from '../../hooks/useDebounce';
import { toast } from 'react-hot-toast';
import { useAdminT } from '../../utils/adminI18n';

const parseTags = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
};

const STATUS_FILTER_VALUES = ['', 'live', 'listed', 'ai_issues', 'hidden'];

const AdminSketchbooks = () => {
  const { ta, tStatus, tLicense } = useAdminT();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const formatListingPrice = useCallback((sb) => {
    if (sb.price_personal != null || sb.price_commercial != null) {
      const parts = [];
      if (sb.price_personal != null) parts.push(`${tLicense('personal')} ${Number(sb.price_personal).toFixed(0)}`);
      if (sb.price_commercial != null) parts.push(`${tLicense('commercial')} ${Number(sb.price_commercial).toFixed(0)}`);
      return parts.join(' · ') + ' MAD';
    }
    if (sb.price) return ta('common.currencyMad', { amount: Number(sb.price).toFixed(0) });
    return ta('common.emptyDash');
  }, [ta, tLicense]);

  const statusFilters = useMemo(() => STATUS_FILTER_VALUES.map((value) => ({
    value,
    label: value === '' ? tStatus('all')
      : value === 'ai_issues' ? ta('sketchbooks.filters.aiIssues')
        : tStatus(value),
  })), [tStatus, ta]);

  const tableHeaders = useMemo(() => [
    ta('sketchbooks.table.sketchbook'),
    ta('sketchbooks.table.artist'),
    ta('sketchbooks.table.status'),
    ta('sketchbooks.table.listed'),
    ta('sketchbooks.table.technique'),
    ta('sketchbooks.table.prices'),
    ta('sketchbooks.table.likes'),
    ta('sketchbooks.table.date'),
    ta('common.actions'),
  ], [ta]);

  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [tags, setTags]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [status, setStatus]     = useState(searchParams.get('status') || '');
  const [search, setSearch]     = useState('');
  const [technique, setTechnique] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    axiosInstance.get('/admin/technique-tags').then((r) => setTags(r.data.tags)).catch(() => {});
  }, []);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/sketchbooks', {
        params: {
          status:    status    || undefined,
          search:    debouncedSearch || undefined,
          technique: technique || undefined,
          price_min: priceMin  || undefined,
          price_max: priceMax  || undefined,
          page,
        },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch {
      toast.error(ta('sketchbooks.toast.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch, technique, priceMin, priceMax, page, ta]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleModerate = async (e, id, action) => {
    e.stopPropagation();
    if (action === 'hide' && !window.confirm(ta('sketchbooks.confirm.hide'))) return;
    try {
      const payload = action === 'hide'
        ? { action, reason: window.prompt(ta('sketchbooks.confirm.reasonOptional')) || ta('sketchbooks.toast.hiddenReasonDefault') }
        : { action };
      await axiosInstance.patch(`/admin/sketchbooks/${id}/moderate`, payload);
      toast.success(
        action === 'hide' ? ta('sketchbooks.toast.hidden')
          : action === 'unlist' ? ta('sketchbooks.toast.unlisted')
            : ta('sketchbooks.toast.updated'),
      );
      fetchData();
    } catch {
      toast.error(ta('common.actionFailed'));
    }
  };

  const resetFilters = () => {
    setSearch(''); setTechnique(''); setPriceMin(''); setPriceMax(''); setStatus(''); setPage(1);
  };

  const hasActiveFilter = status || search || technique || priceMin || priceMax;

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('sketchbooks.title')}</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('sketchbooks.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        <SummaryCard icon={<BookOpen size={20} />} label={ta('sketchbooks.summary.total')} value={summary.total} color={P} />
        <SummaryCard icon={<Eye size={20} />} label={ta('sketchbooks.summary.live')} value={summary.live} color="#10B981" />
        <SummaryCard icon={<Cpu size={20} />} label={ta('sketchbooks.summary.aiIssues')} value={summary.ai_issues} color="#F59E0B" />
        <SummaryCard icon={<EyeOff size={20} />} label={ta('sketchbooks.summary.hidden')} value={summary.hidden} color="#EF4444" />
      </div>

        <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm mb-5 space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text" value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder={ta('sketchbooks.searchPlaceholder')}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
              {statusFilters.map((f) => (
                <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                  style={status === f.value ? { background: P, color: '#fff', boxShadow: `0 4px 12px ${P}40` } : { background: '#F3F4F6', color: '#6B7280' }}>
                  {f.label}
                </button>
              ))}
            </div>
            <button onClick={() => setShowFilters((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ml-auto"
              style={showFilters ? { background: P, color: '#fff' } : { background: '#F3F4F6', color: '#6B7280' }}>
              <SlidersHorizontal size={14} /> {ta('common.advanced')}
            </button>
          </div>

          {showFilters && (
            <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <Tag size={14} className="text-gray-400" />
                <select value={technique} onChange={(e) => { setTechnique(e.target.value); setPage(1); }}
                  className="border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 bg-white">
                  <option value="">{ta('sketchbooks.filters.allTechniques')}</option>
                  {tags.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-medium whitespace-nowrap">{ta('common.priceMad')}</span>
                <input type="number" value={priceMin} onChange={(e) => { setPriceMin(e.target.value); setPage(1); }}
                  placeholder={ta('common.min')} className="w-20 border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                <span className="text-gray-300">—</span>
                <input type="number" value={priceMax} onChange={(e) => { setPriceMax(e.target.value); setPage(1); }}
                  placeholder={ta('common.max')} className="w-20 border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100" />
              </div>
              {hasActiveFilter && (
                <button onClick={resetFilters} className="text-xs text-red-400 font-bold hover:text-red-600 transition-colors ml-auto">
                  {ta('common.resetAll')}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[22px] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {tableHeaders.map((h, i) => (
                    <th key={i} className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest px-5 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-16 text-gray-400 text-sm">{ta('common.loading')}</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-16 text-gray-400 text-sm">{ta('sketchbooks.empty')}</td></tr>
              ) : data.map((sb) => (
                <tr key={sb.id} onClick={() => navigate(`/admin/sketchbooks/${sb.id}`)}
                  className="border-b border-gray-50 hover:bg-indigo-50/30 transition-colors cursor-pointer">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center" style={{ background: sb.cover_color || P }}>
                        {sb.cover_image
                          ? <img src={sb.cover_image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                          : <span className="text-white font-black text-sm">{sb.title?.[0]?.toUpperCase()}</span>}
                      </div>
                      <p className="text-sm font-bold text-gray-900 max-w-[130px] truncate">{sb.title}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <AdminAvatar src={sb.user?.avatar_url} name={sb.user?.username} size={28} />
                      <span className="text-sm text-gray-600">@{sb.user?.username}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={sb.review_status} />
                      {sb.ai_failed > 0 && (
                        <span className="text-[10px] font-bold text-amber-600">{ta('sketchbooks.aiFailedCount', { count: sb.ai_failed })}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {sb.is_for_sale
                      ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 whitespace-nowrap">{ta('sketchbooks.forSale')}</span>
                      : <span className="text-gray-300 text-xs">{ta('common.emptyDash')}</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {parseTags(sb.technique_tags).slice(0, 2).map((t) => (
                        <span key={t} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-700 whitespace-nowrap">
                    {formatListingPrice(sb)}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-700">{(sb.likes_count ?? 0).toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm text-gray-400 whitespace-nowrap">{sb.created_at}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {sb.review_status !== 'rejected' ? (
                        <button onClick={(e) => handleModerate(e, sb.id, 'hide')} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors whitespace-nowrap">
                          {ta('sketchbooks.actions.hide')}
                        </button>
                      ) : (
                        <button onClick={(e) => handleModerate(e, sb.id, 'restore')} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors whitespace-nowrap">
                          {ta('sketchbooks.actions.restore')}
                        </button>
                      )}
                      {sb.is_for_sale && (
                        <button onClick={(e) => handleModerate(e, sb.id, 'unlist')} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors whitespace-nowrap">
                          {ta('sketchbooks.actions.unlist')}
                        </button>
                      )}
                      {sb.ai_failed > 0 && (
                        <button onClick={(e) => { e.stopPropagation(); navigate('/admin/ai-queue?status=failed'); }} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors whitespace-nowrap">
                          {ta('sketchbooks.actions.ai')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
              <p className="text-xs text-gray-400">{total} {ta('common.total')}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
                <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
                <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const StatusBadge = ({ status }) => {
  const { tReview } = useAdminT();
  const map = { pending: 'bg-amber-50 text-amber-600', approved: 'bg-emerald-50 text-emerald-600', rejected: 'bg-red-50 text-red-500' };
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${map[status] || 'bg-gray-100 text-gray-500'}`}>{tReview(status)}</span>;
};

export default AdminSketchbooks;
