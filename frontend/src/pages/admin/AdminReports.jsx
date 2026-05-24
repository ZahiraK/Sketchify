import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axiosInstance from '../../api/axios';
import { TrendingUp, DollarSign, ShoppingCart, Percent, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6366F1';
const STATUS_FILTERS = [
  { label: 'All',       value: '' },
  { label: 'Completed', value: 'completed' },
  { label: 'Pending',   value: 'pending' },
  { label: 'Refunded',  value: 'refunded' },
  { label: 'Failed',    value: 'failed' },
];

const AdminReports = () => {
  const [searchParams] = useSearchParams();

  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus]     = useState(searchParams.get('status') || '');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);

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
      toast.success('Report exported!');
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Sales</h2>
            <p className="text-gray-400 text-sm">Marketplace purchases — downloads and licenses (MAD).</p>
          </div>
          <button
            onClick={handleExport} disabled={exporting}
            className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-60"
            style={{ background: P, boxShadow: '0 6px 16px rgba(99,102,241,0.25)' }}
          >
            <Download size={16} /> {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-5 mb-7">
          <SummaryCard icon={<TrendingUp size={20} />}   label="Total Revenue"  value={summary.total_revenue}  color={P} />
          <SummaryCard icon={<DollarSign size={20} />}   label="This Month"     value={summary.month_revenue}  color="#8B5CF6" />
          <SummaryCard icon={<ShoppingCart size={20} />} label="Total Sales"    value={summary.total_sales}    color="#10B981" />
          <SummaryCard icon={<Percent size={20} />}      label="Platform Fees"  value={summary.platform_fees}  color="#F59E0B" />
        </div>

        {/* Status filter */}
        <div className="bg-white rounded-3xl p-5 border border-gray-50 shadow-sm mb-5 flex items-center gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
              style={status === f.value ? { background: P, color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.25)' } : { background: '#F3F4F6', color: '#6B7280' }}>
              {f.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-gray-400">{total} purchases</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl border border-gray-50 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Buyer', 'Artist', 'Sketchbook', 'License', 'Total', 'Artist', 'Platform', 'Download', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-5 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-16 text-gray-400 text-sm">Loading…</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-16 text-gray-400 text-sm">No purchases found.</td></tr>
              ) : data.map((t) => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4"><UserCell user={t.buyer} /></td>
                  <td className="px-5 py-4"><UserCell user={t.seller} /></td>
                  <td className="px-5 py-4 text-sm text-gray-600 max-w-[120px] truncate">{t.sketchbook}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.license_type === 'commercial' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {t.license_type || 'personal'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">{t.amount_total} MAD</td>
                  <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">{t.amount_artist} MAD</td>
                  <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {t.amount_platform} MAD
                    {t.platform_fee_pct != null && <span className="block text-[10px] text-gray-400">{t.platform_fee_pct}% fee</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.download_ready ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {t.download_ready ? 'Ready' : 'Expired'}
                    </span>
                  </td>
                  <td className="px-5 py-4"><TxBadge status={t.status} /></td>
                  <td className="px-5 py-4 text-sm text-gray-400 whitespace-nowrap">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {lastPage > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
              <p className="text-xs text-gray-400">{total} total</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
                <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
                <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p><p className="text-lg font-black text-gray-900 leading-tight">{value ?? '—'}</p></div>
  </div>
);

const UserCell = ({ user }) => (
  <div className="flex items-center gap-2">
    <img src={user?.avatar || `https://i.pravatar.cc/32?u=${user?.username}`} alt="" className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
    <span className="text-sm text-gray-600 whitespace-nowrap">@{user?.username}</span>
  </div>
);

const TxBadge = ({ status }) => {
  const map = { completed: 'bg-emerald-50 text-emerald-600', pending: 'bg-amber-50 text-amber-600', refunded: 'bg-blue-50 text-blue-500', failed: 'bg-red-50 text-red-500' };
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-500'}`}>{status}</span>;
};

export default AdminReports;
