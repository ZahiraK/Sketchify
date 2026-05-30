import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import axiosInstance from '../../api/axios';
import { Cpu, Clock, CheckCircle, XCircle, RefreshCw, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminAvatar from '../../components/admin/AdminAvatar';
import { useAdminT } from '../../utils/adminI18n';

const STATUS_ICONS = {
  pending: <Clock size={12} />,
  processing: <RefreshCw size={12} className="animate-spin" />,
  completed: <CheckCircle size={12} />,
  failed: <XCircle size={12} />,
};

const STATUS_STYLES = {
  pending: { bg: 'bg-amber-50', text: 'text-amber-600' },
  processing: { bg: 'bg-blue-50', text: 'text-blue-600' },
  completed: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
  failed: { bg: 'bg-red-50', text: 'text-red-500' },
};

const FILTER_VALUES = ['', 'pending', 'processing', 'completed', 'failed'];

const AdminAIQueue = () => {
  const { ta, tStatus } = useAdminT();
  const navigate = useNavigate();
  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [status, setStatus]     = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);

  const filters = useMemo(() => FILTER_VALUES.map((value) => ({
    value,
    label: value === '' ? tStatus('all') : tStatus(value),
  })), [tStatus]);

  const tableHeaders = useMemo(() => [
    ta('aiQueue.table.page'),
    ta('aiQueue.table.sketchbook'),
    ta('aiQueue.table.artist'),
    ta('aiQueue.table.aiStatus'),
    ta('aiQueue.table.added'),
    ta('common.actions'),
  ], [ta]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/ai-queue', { params: { status: status || undefined, page } });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [status, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action) => {
    if (action === 'remove' && !window.confirm(ta('aiQueue.confirm.remove'))) return;
    try {
      await axiosInstance.patch(`/admin/ai-queue/${id}`, { action });
      toast.success(action === 'retry' ? ta('aiQueue.toast.retryQueued') : ta('aiQueue.toast.pageRemoved'));
      fetchData();
    } catch { toast.error(ta('common.actionFailed')); }
  };

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('aiQueue.title')}</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('aiQueue.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        <SCard icon={<Clock size={20} />} label={ta('aiQueue.summary.pending')} value={summary.pending} color="#F59E0B" />
        <SCard icon={<RefreshCw size={20} />} label={ta('aiQueue.summary.processing')} value={summary.processing} color="#3B82F6" />
        <SCard icon={<CheckCircle size={20} />} label={ta('aiQueue.summary.completed')} value={summary.completed} color="#10B981" />
        <SCard icon={<XCircle size={20} />} label={ta('aiQueue.summary.failed')} value={summary.failed} color="#EF4444" />
      </div>

        <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm mb-5">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
              {filters.map((f) => (
                <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                  style={status === f.value ? { background: P, color: '#fff', boxShadow: `0 4px 12px ${P}40` } : { background: '#F3F4F6', color: '#6B7280' }}>
                  {f.label}
                </button>
              ))}
            </div>
            <span className="ml-auto text-xs text-gray-400">{ta('common.pagesTotal', { count: total })}</span>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {tableHeaders.map((h, i) => (
                    <th key={i} className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest px-6 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">{ta('common.loading')}</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">{ta('aiQueue.empty')}</td></tr>
              ) : data.map((p) => {
                const sc = STATUS_STYLES[p.ai_status] || STATUS_STYLES.pending;
                return (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.thumbnail
                          ? <img src={p.thumbnail} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                          : <div className="w-full h-full flex items-center justify-center text-gray-300"><Eye size={16} /></div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800 max-w-[140px]">
                      <button type="button" onClick={() => p.sketchbook?.id && navigate(`/admin/sketchbooks/${p.sketchbook.id}`)}
                        className="truncate hover:underline text-left w-full" style={{ color: P }}>
                        {p.sketchbook?.title}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <AdminAvatar src={p.user?.avatar_url} name={p.user?.username} size={28} />
                        <span className="text-sm text-gray-600">@{p.user?.username}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${sc.bg} ${sc.text}`}>
                        {STATUS_ICONS[p.ai_status] || STATUS_ICONS.pending}{tStatus(p.ai_status)}
                      </span>
                      {p.ai_failure_reason && (
                        <p className="text-[10px] text-red-500 mt-1 max-w-[140px] truncate" title={p.ai_failure_reason}>{p.ai_failure_reason}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{p.created_at}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {p.ai_status !== 'completed' && (
                          <button onClick={() => handleAction(p.id, 'retry')}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white transition-colors"
                          style={{ background: P }}>
                            <RefreshCw size={11} /> {ta('aiQueue.actions.retry')}
                          </button>
                        )}
                        <button onClick={() => handleAction(p.id, 'remove')}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-red-500 bg-red-50 hover:bg-red-100 transition-colors">
                          {ta('aiQueue.actions.removePage')}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            </table>
          </div>
          {lastPage > 1 && <Pagination page={page} lastPage={lastPage} total={total} setPage={setPage} />}
        </div>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const Pagination = ({ page, lastPage, total, setPage }) => {
  const { ta } = useAdminT();
  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
      <p className="text-xs text-gray-400">{ta('common.pagesTotal', { count: total })}</p>
      <div className="flex items-center gap-2">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
        <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
        <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
      </div>
    </div>
  );
};

export default AdminAIQueue;
