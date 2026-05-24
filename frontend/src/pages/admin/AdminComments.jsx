import React, { useState, useEffect, useCallback } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axiosInstance from '../../api/axios';
import { Search, MessageSquare, Trash2, AlertTriangle, UserX, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6366F1';

const AdminComments = () => {
  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);
  const [acting, setActing]     = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/comments', {
        params: { search: search || undefined, page },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const deleteComment = async (id) => {
    setActing('del' + id);
    try {
      await axiosInstance.delete(`/admin/comments/${id}`);
      toast.success('Comment deleted');
      setData((prev) => prev.filter((c) => c.id !== id));
      setTotal((t) => t - 1);
    } catch { toast.error('Failed to delete'); }
    finally { setActing(null); }
  };

  const handleUser = async (userId, action, username) => {
    setActing(action + userId);
    try {
      await axiosInstance.patch(`/admin/users/${userId}/ban`, { action });
      toast.success(`${action === 'warn' ? 'Warning sent' : 'User banned'} — @${username}`);
    } catch { toast.error('Action failed'); }
    finally { setActing(null); }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Moderate Comments</h2>
          <p className="text-gray-400 text-sm">Review and remove inappropriate comments from the platform.</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-5 mb-7">
          <SCard icon={<MessageSquare size={20} />} label="Total Comments" value={summary.total}     color={P} />
          <SCard icon={<Calendar size={20} />}      label="Today"          value={summary.today}     color="#8B5CF6" />
          <SCard icon={<Calendar size={20} />}      label="This Week"      value={summary.this_week} color="#10B981" />
        </div>

        {/* Search */}
        <div className="bg-white rounded-3xl p-5 border border-gray-50 shadow-sm mb-5 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search in comment text…"
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20" />
          </div>
          <span className="text-xs text-gray-400 ml-auto">{total} comments</span>
        </div>

        {/* Comments list */}
        <div className="space-y-3">
          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center text-gray-400 text-sm border border-gray-50 shadow-sm">Loading…</div>
          ) : data.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-50 shadow-sm">
              <MessageSquare size={36} className="mx-auto mb-2 text-gray-300" />
              <p className="text-gray-400 text-sm">No comments found.</p>
            </div>
          ) : data.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* User avatar */}
                <img src={c.user?.avatar_url || `https://i.pravatar.cc/40?u=${c.user?.id}`} alt=""
                  className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                  onError={(e) => { e.target.src = `https://i.pravatar.cc/40?u=${c.user?.id}`; }} />

                <div className="flex-1 min-w-0">
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-gray-900">@{c.user?.username}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{c.created_at}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-indigo-500 font-semibold truncate max-w-[200px]">
                      on "{c.sketchbook?.title}"
                    </span>
                  </div>

                  {/* Comment body */}
                  <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl px-4 py-3 mb-3">{c.body}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      disabled={acting === 'del' + c.id}
                      onClick={() => deleteComment(c.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50">
                      <Trash2 size={11} /> Delete
                    </button>
                    <button
                      disabled={acting === 'warn' + c.user?.id}
                      onClick={() => handleUser(c.user?.id, 'warn', c.user?.username)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors disabled:opacity-50">
                      <AlertTriangle size={11} /> Warn User
                    </button>
                    <button
                      disabled={acting === 'ban' + c.user?.id}
                      onClick={() => handleUser(c.user?.id, 'ban', c.user?.username)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50">
                      <UserX size={11} /> Ban User
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {lastPage > 1 && !loading && (
          <div className="flex items-center justify-between mt-5 bg-white rounded-2xl px-6 py-4 border border-gray-50 shadow-sm">
            <p className="text-xs text-gray-400">{total} total</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
              <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
              <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
            </div>
          </div>
        )}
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

export default AdminComments;
