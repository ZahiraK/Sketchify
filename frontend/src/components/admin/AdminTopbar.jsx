import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Search, Bell, X, LogOut, User as UserIcon, Clock, CheckCircle, ShoppingCart, Check, Trash2, Settings } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { logout } from '../../features/authSlice';
import AdminAvatar from './AdminAvatar';

const P = '#6f63ff';

const NOTIF_ROUTES = {
  pending_review: (n) => n.data?.link_id ? `/admin/sketchbooks/${n.data.link_id}` : '/admin/sketchbooks',
  new_user:       () => '/admin/users',
  new_sale:       () => '/admin/sales',
};

const NOTIF_ICONS = {
  pending_review: <Clock size={14} className="text-amber-500" />,
  new_user:       <CheckCircle size={14} className="text-emerald-500" />,
  new_sale:       <ShoppingCart size={14} className="text-purple-500" />,
};

const GlobalSearch = ({ navigate }) => {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const timer = useRef(null);

  const C = '#6f63ff';

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const doSearch = useCallback(async (val) => {
    if (val.length < 2) { setResults(null); setOpen(false); return; }
    setLoading(true);
    try {
      const r = await axiosInstance.get('/admin/search', { params: { q: val } });
      setResults(r.data);
      setOpen(true);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const onChange = (e) => {
    const val = e.target.value;
    setQ(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => doSearch(val), 320);
  };

  const go = (path) => { setOpen(false); setQ(''); setResults(null); navigate(path); };

  const hasResults = results && (results.users?.length > 0 || results.sketchbooks?.length > 0);

  return (
    <div className="relative w-full max-w-sm" ref={ref}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
      <input
        type="text"
        value={q}
        onChange={onChange}
        onFocus={() => { if (results) setOpen(true); }}
        placeholder="Search users, sketchbooks…"
        className="w-full pl-12 pr-10 py-2.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 focus:outline-none focus:ring-4 focus:ring-[#6f63ff]/5 transition-all font-medium text-sm"
      />
      {q && (
        <button onClick={() => { setQ(''); setResults(null); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
          <X size={15} />
        </button>
      )}

      {open && (
        <div className="absolute top-14 left-0 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8"><div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderColor: C }}></div></div>
          ) : !hasResults ? (
            <p className="text-center text-sm text-gray-400 py-8">No results for "{q}"</p>
          ) : (
            <>
              {results.users?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 pt-4 pb-2">Users</p>
                  {results.users.map((u) => (
                    <button key={u.id} onClick={() => go('/admin/users')}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition-colors text-left">
                      <AdminAvatar src={u.avatar_url} name={u.username} size={32} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{u.display_name || u.username}</p>
                        <p className="text-[11px] text-gray-400">@{u.username} · {u.is_admin ? 'Admin' : u.is_artist ? 'Artist' : 'User'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {results.sketchbooks?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 pt-4 pb-2">Sketchbooks</p>
                  {results.sketchbooks.map((sb) => (
                    <button key={sb.id} onClick={() => go(`/admin/sketchbooks/${sb.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition-colors text-left">
                      <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ background: sb.cover_color || C }}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{sb.title}</p>
                        <p className="text-[11px] text-gray-400">@{sb.username}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const AdminTopbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const fetchNotifs = useCallback(async () => {
    try {
      const r = await axiosInstance.get('/admin/notifications');
      setNotifs(r.data.notifications ?? []);
      setUnreadCount(r.data.unread_count ?? 0);
    } catch { /* silent */ }
  }, [axiosInstance]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  useEffect(() => { if (notifOpen) fetchNotifs(); }, [notifOpen, fetchNotifs]);

  useEffect(() => {
    const h = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const getPath = (n) => {
    switch (n.type) {
      case 'pending_review': return `/admin/sketchbooks/${n.link_id}`;
      case 'new_user': return '/admin/users';
      case 'new_sale': return '/admin/marketplace';
      default: return '/admin';
    }
  };

  const handleNotifClick = async (n) => {
    try {
      if (!n.is_read) {
        await axiosInstance.patch(`/admin/notifications/${n.id}/read`);
        setUnreadCount(prev => Math.max(0, prev - 1));
        setNotifs(prev => prev.map(item => item.id === n.id ? { ...item, is_read: true } : item));
      }
      navigate(getPath(n));
      setNotifOpen(false);
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const handleMarkAllRead = async (e) => {
    if (e) e.stopPropagation();
    try {
      await axiosInstance.patch('/admin/notifications/read-all');
      setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const handleDelete = async (e, n) => {
    e.stopPropagation();
    try {
      await axiosInstance.delete(`/admin/notifications/${n.id}`);
      setNotifs(prev => prev.filter(x => x.id !== n.id));
      if (!n.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const handleLogout = () => { dispatch(logout()); navigate('/auth'); };
  const hasUnread = unreadCount > 0;

  return (
    <header className="h-20 bg-white border-b border-gray-100 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3 flex-1 mr-4">
        <button onClick={onMenuClick} className="md:hidden p-2 rounded-xl hover:bg-gray-50 text-gray-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        <GlobalSearch navigate={navigate} />
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2.5 bg-gray-50 text-gray-500 rounded-xl hover:bg-indigo-50 hover:text-[#6f63ff] transition-all relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">Notifications</span>
                {hasUnread ? (
                  <button onClick={handleMarkAllRead} className="text-xs font-bold text-[#6f63ff] hover:text-indigo-700 transition-colors">Clear view</button>
                ) : notifs.length > 0 ? (
                  <span className="text-[10px] font-bold text-gray-400">All caught up ✓</span>
                ) : null}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {notifs.length === 0 ? (
                  <p className="p-8 text-center text-xs text-gray-400">No recent activity</p>
                ) : notifs.map((n, i) => (
                  <div key={i} onClick={() => handleNotifClick(n)} className={`group flex items-start gap-3 p-3.5 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? 'bg-indigo-50/40' : ''}`}>
                    <div className="mt-0.5 flex-shrink-0 relative">
                      {n.avatar ? (
                        <AdminAvatar src={n.avatar} name={n.message} size={24} />
                      ) : (
                        <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center">
                          {NOTIF_ICONS[n.type] || <Bell size={12} className="text-gray-400" />}
                        </div>
                      )}
                      {!n.is_read && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#6f63ff] border border-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs leading-tight font-bold ${!n.is_read ? 'text-gray-900' : 'text-gray-600'}`}>{n.message}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{n.sub || n.time}</p>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button title="Dismiss" onClick={(e) => handleDelete(e, n)} className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/admin/sketchbooks?status=pending" className="block p-3 text-center text-xs font-bold text-[#6f63ff] hover:bg-slate-50 border-t border-gray-100 transition-colors" onClick={() => setNotifOpen(false)}>
                View Review Queue
              </Link>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 p-1 bg-gray-50 rounded-full hover:bg-indigo-50 transition-all group"
          >
            <AdminAvatar src={user?.avatar_url} name={user?.username} size={36} />
            <div className="text-left hidden lg:block pr-3">
              <p className="text-xs font-bold text-gray-900 truncate w-24">{user?.display_name || user?.username}</p>
              <p className="text-[10px] text-gray-400 font-medium">Administrator</p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden py-2 px-2">
              <button 
                onClick={() => { navigate('/admin/profile'); setProfileOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-[#6f63ff] transition-all"
              >
                <UserIcon size={18} className="text-gray-400" /> My Profile
              </button>
              <button 
                onClick={() => { navigate('/admin/settings'); setProfileOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-[#6f63ff] transition-all"
              >
                <Settings size={18} className="text-gray-400" /> Settings
              </button>
              <div className="h-px bg-gray-100 my-1 mx-2" />
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-all"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
