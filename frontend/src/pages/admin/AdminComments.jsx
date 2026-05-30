import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import axiosInstance from '../../api/axios';
import { Search, MessageSquare, Trash2, AlertTriangle, UserX, ChevronLeft, ChevronRight, Calendar, Flag } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useDebounce from '../../hooks/useDebounce';
import AdminAvatar from '../../components/admin/AdminAvatar';
import { useAdminT } from '../../utils/adminI18n';

const AdminComments = () => {
  const { ta, tStatus } = useAdminT();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'reported' ? 'reported' : 'all';

  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [acting, setActing] = useState(null);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = tab === 'reported' ? '/admin/comment-reports' : '/admin/comments';
      const params = tab === 'reported'
        ? { search: debouncedSearch || undefined, page, status: 'pending' }
        : { search: debouncedSearch || undefined, page };

      const res = await axiosInstance.get(endpoint, { params });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [debouncedSearch, page, tab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setTab = (next) => {
    setSearchParams(next === 'reported' ? { tab: 'reported' } : {});
    setPage(1);
  };

  const deleteComment = async (id) => {
    setActing('del' + id);
    try {
      await axiosInstance.delete(`/admin/comments/${id}`);
      toast.success(ta('comments.toast.deleted'));
      fetchData();
    } catch { toast.error(ta('comments.toast.deleteFailed')); }
    finally { setActing(null); }
  };

  const handleReport = async (reportId, action) => {
    setActing(action + reportId);
    try {
      await axiosInstance.patch(`/admin/comment-reports/${reportId}`, { action });
      toast.success(ta('commentReports.toast.updated'));
      fetchData();
    } catch { toast.error(ta('common.actionFailed')); }
    finally { setActing(null); }
  };

  const handleUser = async (userId, action, username) => {
    setActing(action + userId);
    try {
      await axiosInstance.patch(`/admin/users/${userId}/ban`, { action });
      toast.success(action === 'warn'
        ? ta('comments.toast.warningSent')
        : ta('comments.toast.userBanned'));
    } catch { toast.error(ta('common.actionFailed')); }
    finally { setActing(null); }
  };

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('comments.title')}</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('comments.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <SCard icon={<MessageSquare size={20} />} label={ta('comments.summary.totalComments')} value={summary.total} color={P} />
        <SCard icon={<Flag size={20} />} label={ta('commentReports.summary.pending')} value={summary.pending} color="#EF4444" />
        <SCard icon={<Calendar size={20} />} label={ta('comments.summary.today')} value={summary.today} color="#8B5CF6" />
      </div>

      <div className="flex gap-2 mb-5">
        {['all', 'reported'].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
              tab === key ? 'text-white' : 'bg-white text-[#8895A6] border border-gray-100'
            }`}
            style={tab === key ? { backgroundColor: P } : {}}
          >
            {ta(`comments.tabs.${key}`)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm mb-5 flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={ta('comments.searchPlaceholder')}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100" />
        </div>
        <span className="text-xs text-gray-400 ml-auto">{ta('common.commentsTotal', { count: total })}</span>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 text-sm border border-gray-100 shadow-sm">{ta('common.loading')}</div>
        ) : data.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
            <MessageSquare size={36} className="mx-auto mb-2 text-gray-300" />
            <p className="text-gray-400 text-sm">{tab === 'reported' ? ta('commentReports.empty') : ta('comments.empty')}</p>
          </div>
        ) : tab === 'reported' ? data.map((r) => (
          <div key={r.id} className="bg-white rounded-[22px] p-5 border border-red-100 shadow-sm">
            <div className="flex items-start gap-4">
              <AdminAvatar src={r.comment?.user?.avatar_url} name={r.comment?.user?.username} size={40} radius="rounded-xl" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-[13px] font-semibold text-[#0F172A]">@{r.comment?.user?.username}</span>
                  <span className="text-gray-300">·</span>
                  <span className="text-xs text-gray-400">{r.created_at}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600">{tStatus(r.status)}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl px-4 py-3 mb-2">{r.comment?.body}</p>
                <p className="text-[11px] text-[#8895A6] mb-1">{ta('commentReports.reportedBy', { username: r.reporter?.username })}</p>
                {r.reason && <p className="text-[11px] text-[#8895A6] mb-3">{ta('commentReports.reason', { reason: r.reason })}</p>}
                <p className="text-xs text-[#6366F1] font-semibold mb-3">{ta('common.onSketchbook', { title: r.comment?.sketchbook?.title })}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button disabled={acting === 'delete_comment' + r.id} onClick={() => handleReport(r.id, 'delete_comment')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-red-500 hover:bg-red-600 disabled:opacity-50">
                    <Trash2 size={11} /> {ta('commentReports.actions.deleteComment')}
                  </button>
                  <button disabled={acting === 'reviewed' + r.id} onClick={() => handleReport(r.id, 'reviewed')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-emerald-700 bg-emerald-50 disabled:opacity-50">
                    {ta('commentReports.actions.markReviewed')}
                  </button>
                  <button disabled={acting === 'dismiss' + r.id} onClick={() => handleReport(r.id, 'dismiss')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-600 bg-gray-100 disabled:opacity-50">
                    {ta('commentReports.actions.dismiss')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )) : data.map((c) => (
          <div key={c.id} className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <AdminAvatar src={c.user?.avatar_url} name={c.user?.username} size={40} radius="rounded-xl" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-[13px] font-semibold text-[#0F172A]">@{c.user?.username}</span>
                  <span className="text-gray-300">·</span>
                  <span className="text-xs text-gray-400">{c.created_at}</span>
                  <span className="text-gray-300">·</span>
                  <span className="text-xs text-[#6366F1] font-semibold truncate max-w-[200px]">
                    {ta('common.onSketchbook', { title: c.sketchbook?.title })}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl px-4 py-3 mb-3">{c.body}</p>
                <div className="flex items-center gap-2">
                  <button disabled={acting === 'del' + c.id} onClick={() => deleteComment(c.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-red-500 hover:bg-red-600 disabled:opacity-50">
                    <Trash2 size={11} /> {ta('comments.actions.delete')}
                  </button>
                  <button disabled={acting === 'warn' + c.user?.id} onClick={() => handleUser(c.user?.id, 'warn', c.user?.username)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-amber-600 bg-amber-50 disabled:opacity-50">
                    <AlertTriangle size={11} /> {ta('comments.actions.warnUser')}
                  </button>
                  <button disabled={acting === 'ban' + c.user?.id} onClick={() => handleUser(c.user?.id, 'ban', c.user?.username)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-500 bg-gray-100 disabled:opacity-50">
                    <UserX size={11} /> {ta('comments.actions.banUser')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {lastPage > 1 && !loading && (
        <div className="flex items-center justify-between mt-5 bg-white rounded-2xl px-6 py-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-400">{total} {ta('common.total')}</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
            <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
            <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
          </div>
        </div>
      )}
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

export default AdminComments;
