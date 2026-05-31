import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import { useSearchParams } from 'react-router-dom';
import axiosInstance from '../../api/axios';
import { TrendingUp, DollarSign, ShoppingCart, Percent, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminAvatar from '../../components/admin/AdminAvatar';
import { useAdminT } from '../../utils/adminI18n';

const STATUS_FILTER_VALUES = ['', 'completed', 'pending', 'refunded', 'failed'];

const AdminReports = () => {
  const { ta, tStatus, tLicense, tEnum } = useAdminT();
  const [searchParams] = useSearchParams();

  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus]     = useState(searchParams.get('status') || '');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);

  const statusFilters = useMemo(() => STATUS_FILTER_VALUES.map((value) => ({
    value,
    label: value === '' ? tStatus('all') : tStatus(value),
  })), [tStatus]);

  const tableHeaders = useMemo(() => [
    ta('sales.table.buyer'),
    ta('sales.table.artist'),
    ta('sales.table.sketchbook'),
    ta('sales.table.license'),
    ta('sales.table.total'),
    ta('sales.table.artistShare'),
    ta('sales.table.platformShare'),
    ta('sales.table.download'),
    ta('sales.table.status'),
    ta('sales.table.date'),
  ], [ta]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/reports', {
        params: { status: status || undefined, page },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [status, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/admin/reports/export`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'text/csv' },
      });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `sketchify_sales_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(ta('sales.toast.exported'));
    } catch {
      toast.error(ta('sales.toast.exportFailed'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('sales.title')}</h2>
          <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('sales.subtitle')}</p>
        </div>
        <button
          onClick={handleExport} disabled={exporting}
          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-60"
          style={{ background: P, boxShadow: `0 6px 16px ${P}40` }}
        >
          <Download size={16} /> {exporting ? ta('common.exporting') : ta('sales.exportCsv')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        <SummaryCard icon={<TrendingUp size={20} />} label={ta('sales.summary.totalRevenue')} value={summary.total_revenue} color={P} />
        <SummaryCard icon={<DollarSign size={20} />} label={ta('sales.summary.thisMonth')} value={summary.month_revenue} color="#8B5CF6" />
        <SummaryCard icon={<ShoppingCart size={20} />} label={ta('sales.summary.totalSales')} value={summary.total_sales} color="#10B981" />
        <SummaryCard icon={<Percent size={20} />} label={ta('sales.summary.platformFees')} value={summary.platform_fees} color="#F59E0B" />
      </div>

        <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm mb-5 flex items-center gap-2 flex-wrap">
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            {statusFilters.map((f) => (
              <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
                className="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                style={status === f.value ? { background: P, color: '#fff', boxShadow: `0 4px 12px ${P}40` } : { background: '#F3F4F6', color: '#6B7280' }}>
                {f.label}
              </button>
            ))}
          </div>
          <span className="ml-auto text-xs text-gray-400">{ta('common.purchasesTotal', { count: total })}</span>
        </div>

        <div className="bg-white rounded-[22px] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {tableHeaders.map((h) => (
                    <th key={h} className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest px-5 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-16 text-gray-400 text-sm">{ta('common.loading')}</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-16 text-gray-400 text-sm">{ta('sales.empty')}</td></tr>
              ) : data.map((t) => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4"><UserCell user={t.buyer} /></td>
                  <td className="px-5 py-4"><UserCell user={t.seller} /></td>
                  <td className="px-5 py-4 text-sm text-gray-600 max-w-[120px] truncate">{t.sketchbook}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.license_type === 'commercial' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {tLicense(t.license_type || 'personal')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">{ta('common.currencyAmount', { amount: t.amount_total })}</td>
                  <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">{ta('common.currencyAmount', { amount: t.amount_artist })}</td>
                  <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {ta('common.currencyAmount', { amount: t.amount_platform })}
                    {t.platform_fee_pct != null && <span className="block text-[10px] text-gray-400">{ta('common.feePct', { pct: t.platform_fee_pct })}</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.download_ready ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {tEnum('download', t.download_ready ? 'ready' : 'expired')}
                    </span>
                  </td>
                  <td className="px-5 py-4"><TxBadge status={t.status} /></td>
                  <td className="px-5 py-4 text-sm text-gray-400 whitespace-nowrap">{t.date}</td>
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
    <div><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{label}</p><p className="text-lg font-black text-gray-900 leading-tight">{value ?? '—'}</p></div>
  </div>
);

const UserCell = ({ user }) => (
  <div className="flex items-center gap-2">
    <AdminAvatar src={user?.avatar || user?.avatar_url} name={user?.username} size={28} />
    <span className="text-sm text-gray-600 whitespace-nowrap">@{user?.username}</span>
  </div>
);

const TxBadge = ({ status }) => {
  const { tStatus } = useAdminT();
  const map = { completed: 'bg-emerald-50 text-emerald-600', pending: 'bg-amber-50 text-amber-600', refunded: 'bg-blue-50 text-blue-500', failed: 'bg-red-50 text-red-500' };
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${map[status] || 'bg-gray-100 text-gray-500'}`}>{tStatus(status)}</span>;
};

export default AdminReports;
