import React, { useState, useEffect, useCallback } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import axiosInstance from '../../api/axios';
import { Search, DollarSign, Users, TrendingUp, ChevronLeft, ChevronRight, CheckCircle, X, Clock } from 'lucide-react';
import AdminAvatar from '../../components/admin/AdminAvatar';
import useDebounce from '../../hooks/useDebounce';
import { toast } from 'react-hot-toast';
import { useAdminT } from '../../utils/adminI18n';

const PAYOUT_ACTION_KEYS = {
  approve: 'payouts.actions.approve',
  mark_paid: 'payouts.actions.markPaid',
  reject: 'payouts.actions.reject',
};

const AdminPayouts = () => {
  const { ta, tStatus } = useAdminT();
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [view, setView] = useState('pending');
  const [processing, setProcessing] = useState(null);

  const debouncedSearch = useDebounce(search, 500);

  const tableHeaders = view === 'pending'
    ? [
        ta('payouts.table.artist'),
        ta('payouts.table.amount'),
        ta('payouts.table.paymentMethod'),
        ta('payouts.table.plan'),
        ta('payouts.table.status'),
        ta('payouts.table.actions'),
      ]
    : [
        ta('payouts.table.artist'),
        ta('payouts.table.amount'),
        ta('payouts.table.status'),
        ta('payouts.table.requested'),
        ta('payouts.table.paidAt'),
      ];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/payouts', {
        params: { search: debouncedSearch || undefined, page, view },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [debouncedSearch, page, view]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action, username) => {
    setProcessing(id + action);
    try {
      await axiosInstance.patch(`/admin/payouts/${id}`, { action });
      const actionLabel = ta(PAYOUT_ACTION_KEYS[action] ?? action);
      toast.success(ta('payouts.toast.actionSuccess', { action: actionLabel, username }));
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || ta('common.actionFailed'));
    }
    finally { setProcessing(null); }
  };

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('payouts.title')}</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('payouts.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-7">
        <SCard icon={<DollarSign size={20} />} label={ta('payouts.summary.totalPending')} value={summary.pending_total} color={P} />
        <SCard icon={<TrendingUp size={20} />} label={ta('payouts.summary.paidThisMonth')} value={summary.paid_this_month} color="#10B981" />
        <SCard icon={<Users size={20} />} label={ta('payouts.summary.artistsPending')} value={summary.pending_artists} color="#F59E0B" />
      </div>

      <div className="flex gap-2 mb-5">
        {['pending', 'history'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => { setView(tab); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
              view === tab ? 'text-white' : 'bg-white text-[#8895A6] border border-gray-100'
            }`}
            style={view === tab ? { backgroundColor: P } : {}}
          >
            {ta(`payouts.tabs.${tab}`)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-5">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={ta('payouts.searchPlaceholder')}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {tableHeaders.map((h) => (
                <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-6 py-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={tableHeaders.length} className="text-center py-16 text-gray-400 text-sm">{ta('common.loading')}</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={tableHeaders.length} className="text-center py-16">
                <CheckCircle size={36} className="mx-auto mb-2 text-emerald-400" />
                <p className="text-gray-400 text-sm">{ta('payouts.empty')}</p>
              </td></tr>
            ) : data.map((row) => (
              <tr key={row.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <AdminAvatar src={row.avatar_url} name={row.display_name || row.username} size={36} />
                    <div>
                      <p className="text-sm font-bold text-gray-900">{row.display_name || row.username}</p>
                      <p className="text-xs text-gray-400">@{row.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-lg font-black text-gray-900">{row.amount}</span>
                  <span className="text-xs text-gray-400 ml-1">USD</span>
                </td>
                {view === 'pending' && (
                  <>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${row.method === 'Connected' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                        {row.method}
                      </span>
                      {row.payout_email && <p className="text-[10px] text-gray-400 mt-1 truncate max-w-[140px]">{row.payout_email}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${row.account_plan === 'premium' ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                        {row.account_plan}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-600 capitalize">
                        {tStatus(row.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        {row.status === 'requested' && (
                          <button
                            disabled={processing === row.id + 'approve'}
                            onClick={() => handleAction(row.id, 'approve', row.username)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white transition-colors disabled:opacity-50"
                            style={{ background: P }}
                          >
                            <CheckCircle size={12} /> {ta('payouts.actions.approve')}
                          </button>
                        )}
                        {['requested', 'approved'].includes(row.status) && (
                          <button
                            disabled={processing === row.id + 'mark_paid'}
                            onClick={() => handleAction(row.id, 'mark_paid', row.username)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors disabled:opacity-50"
                          >
                            <Clock size={12} /> {ta('payouts.actions.markPaid')}
                          </button>
                        )}
                        {row.status !== 'paid' && (
                          <button
                            disabled={processing === row.id + 'reject'}
                            onClick={() => handleAction(row.id, 'reject', row.username)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50"
                          >
                            <X size={12} /> {ta('payouts.actions.reject')}
                          </button>
                        )}
                      </div>
                    </td>
                  </>
                )}
                {view === 'history' && (
                  <>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${row.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {tStatus(row.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{row.requested_at}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{row.paid_at || ta('common.emptyDash')}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {lastPage > 1 && <Pagination page={page} lastPage={lastPage} total={total} setPage={setPage} />}
      </div>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p><p className="text-xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const Pagination = ({ page, lastPage, total, setPage }) => {
  const { ta } = useAdminT();
  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
      <p className="text-xs text-gray-400">{ta('common.artistsTotal', { count: total })}</p>
      <div className="flex items-center gap-2">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
        <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
        <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
      </div>
    </div>
  );
};

export default AdminPayouts;
