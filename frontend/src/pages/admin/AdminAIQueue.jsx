import React, { useState, useEffect, useCallback } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axiosInstance from '../../api/axios';
import { Cpu, Clock, CheckCircle, XCircle, RefreshCw, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6366F1';

const STATUS_MAP = {
  pending:    { label: 'Pending',    bg: 'bg-amber-50',   text: 'text-amber-600',  icon: <Clock size={12} /> },
  processing: { label: 'Processing', bg: 'bg-blue-50',    text: 'text-blue-600',   icon: <RefreshCw size={12} className="animate-spin" /> },
  completed:  { label: 'Completed',  bg: 'bg-emerald-50', text: 'text-emerald-600',icon: <CheckCircle size={12} /> },
  failed:     { label: 'Failed',     bg: 'bg-red-50',     text: 'text-red-500',    icon: <XCircle size={12} /> },
};

const FILTERS = [
  { label: 'All',        value: '' },
  { label: 'Pending',    value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Completed',  value: 'completed' },
  { label: 'Failed',     value: 'failed' },
];

const AdminAIQueue = () => {
  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [status, setStatus]     = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);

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
    try {
      await axiosInstance.patch(`/admin/ai-queue/${id}`, { action });
      toast.success(action === 'retry' ? 'Page queued for retry' : 'Process cancelled');
      fetchData();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">AI Processing Queue</h2>
          <p className="text-gray-400 text-sm">Monitor and manage AI-processed sketchbook pages.</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-5 mb-7">
          <SCard icon={<Clock size={20} />}        label="Pending"    value={summary.pending}    color="#F59E0B" />
          <SCard icon={<RefreshCw size={20} />}    label="Processing" value={summary.processing} color="#3B82F6" />
          <SCard icon={<CheckCircle size={20} />}  label="Completed"  value={summary.completed}  color="#10B981" />
          <SCard icon={<XCircle size={20} />}      label="Failed"     value={summary.failed}     color="#EF4444" />
        </div>

        {/* Filter */}
        <div className="bg-white rounded-3xl p-5 border border-gray-50 shadow-sm mb-5 flex items-center gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
              style={status === f.value ? { background: P, color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.25)' } : { background: '#F3F4F6', color: '#6B7280' }}>
              {f.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-gray-400">{total} pages</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl border border-gray-50 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Page', 'Sketchbook', 'Artist', 'AI Status', 'Added', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">Loading…</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">No pages found.</td></tr>
              ) : data.map((p) => {
                const sc = STATUS_MAP[p.ai_status] || STATUS_MAP.pending;
                return (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.thumbnail
                          ? <img src={p.thumbnail} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                          : <div className="w-full h-full flex items-center justify-center text-gray-300"><Eye size={16} /></div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800 max-w-[140px] truncate">{p.sketchbook?.title}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img src={p.user?.avatar_url || `https://i.pravatar.cc/32?u=${p.id}`} alt="" className="w-7 h-7 rounded-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                        <span className="text-sm text-gray-600">@{p.user?.username}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${sc.bg} ${sc.text}`}>
                        {sc.icon}{sc.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{p.created_at}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {p.ai_status !== 'completed' && (
                          <button onClick={() => handleAction(p.id, 'retry')}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-[#6366F1] hover:bg-indigo-700 transition-colors">
                            <RefreshCw size={11} /> Retry
                          </button>
                        )}
                        <button onClick={() => handleAction(p.id, 'cancel')}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-red-500 bg-red-50 hover:bg-red-100 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {lastPage > 1 && <Pagination page={page} lastPage={lastPage} total={total} setPage={setPage} />}
        </div>
      </main>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const Pagination = ({ page, lastPage, total, setPage }) => (
  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
    <p className="text-xs text-gray-400">{total} pages total</p>
    <div className="flex items-center gap-2">
      <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
      <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
      <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
    </div>
  </div>
);

export default AdminAIQueue;
