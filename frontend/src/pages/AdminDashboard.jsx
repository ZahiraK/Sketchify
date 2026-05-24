import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Navigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminAvatar from '../components/admin/AdminAvatar';
import {
  Search, Bell, X, Server, Database, Cpu, HardDrive, Users, BookOpen,
  Monitor, Briefcase, Flag, Star, CreditCard, ShieldCheck, MessageSquare,
  DollarSign, CheckCircle, Clock, ShoppingCart, User as UserIcon,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const P  = '#6366F1';
const PL = '#A1A3FE';
const SH = '0 8px 20px rgba(99,102,241,0.22)';

// ── Global search bar ─────────────────────────────────────────────────────────
const GlobalSearch = ({ navigate }) => {
  const [q, setQ]             = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen]       = useState(false);
  const ref                   = useRef(null);
  const timer                 = useRef(null);

  // close on outside click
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
    <div className="relative w-96" ref={ref}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
      <input
        type="text"
        value={q}
        onChange={onChange}
        onFocus={() => { if (results) setOpen(true); }}
        placeholder="Search users, sketchbooks…"
        className="w-full pl-12 pr-10 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 font-medium text-sm"
      />
      {q && (
        <button onClick={() => { setQ(''); setResults(null); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
          <X size={15} />
        </button>
      )}

      {open && (
        <div className="absolute top-14 left-0 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8"><div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderColor: P }}></div></div>
          ) : !hasResults ? (
            <p className="text-center text-sm text-gray-400 py-8">No results for "{q}"</p>
          ) : (
            <>
              {results.users?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 pt-4 pb-2">Users</p>
                  {results.users.map((u) => (
                    <button key={u.id} onClick={() => go('/admin/users')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50/60 transition-colors text-left">
                      <img src={u.avatar_url || `https://i.pravatar.cc/32?u=${u.id}`} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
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
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50/60 transition-colors text-left">
                      <div className="w-8 h-8 rounded-xl flex-shrink-0" style={{ background: sb.cover_color || P }}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{sb.title}</p>
                        <p className="text-[11px] text-gray-400">@{sb.username} · <StatusDot status={sb.review_status} /></p>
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

const StatusDot = ({ status }) => {
  const c = { pending: 'text-amber-500', approved: 'text-emerald-500', rejected: 'text-red-500' };
  return <span className={`capitalize font-bold ${c[status] || ''}`}>{status}</span>;
};

// ── Notification bell ─────────────────────────────────────────────────────────
const NOTIF_ROUTES = {
  pending_review: (n) => n.link_id ? `/admin/sketchbooks/${n.link_id}` : '/admin/sketchbooks',
  new_user:       () => '/admin/users',
  new_sale:       () => '/admin/reports',
};

const NOTIF_ICONS = {
  pending_review: <Clock size={14} className="text-amber-500" />,
  new_user:       <CheckCircle size={14} className="text-emerald-500" />,
  new_sale:       <ShoppingCart size={14} className="text-purple-500" />,
};

const NotificationBell = ({ navigate }) => {
  const [open, setOpen]   = useState(false);
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const ref               = useRef(null);

  useEffect(() => {
    axiosInstance.get('/admin/notifications').then((r) => {
      setItems(r.data.notifications);
      setCount(r.data.unread_count);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const dismiss = (e, idx) => {
    e.stopPropagation();
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setCount((c) => Math.max(0, c - 1));
  };

  const handleClick = (n) => {
    const path = NOTIF_ROUTES[n.type]?.(n);
    if (path) { navigate(path); setOpen(false); }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)}
        className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 shadow-sm relative hover:text-[#6366F1] transition-colors">
        <Bell size={20} />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 text-[10px] font-black text-white rounded-full flex items-center justify-center" style={{ background: P }}>
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-14 w-84 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden" style={{ width: 340 }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-black text-gray-900">Notifications</h3>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: P }}>{count} pending</span>
              {items.length > 0 && (
                <button onClick={() => { setItems([]); setCount(0); }} className="text-[10px] text-gray-400 hover:text-red-400 font-bold transition-colors">
                  Clear all
                </button>
              )}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {items.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">All caught up!</p>
            ) : items.map((n, i) => (
              <div key={i} onClick={() => handleClick(n)}
                className="flex items-start gap-3 px-5 py-3 hover:bg-indigo-50/40 transition-colors cursor-pointer group relative">
                <img src={n.avatar || 'https://i.pravatar.cc/32'} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    {NOTIF_ICONS[n.type]}
                    <p className="text-xs font-bold text-gray-800 truncate">{n.message}</p>
                  </div>
                  <p className="text-[10px] text-gray-400">{n.sub} · {n.time}</p>
                </div>
                <button
                  onClick={(e) => dismiss(e, i)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-gray-200 flex-shrink-0 mt-0.5"
                >
                  <X size={12} className="text-gray-400" />
                </button>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 border-t border-gray-50">
            <button
              onClick={() => {
                setItems([]);   // mark all as read
                setCount(0);
                setOpen(false);
                navigate('/admin/sketchbooks?status=pending');
              }}
              className="text-xs font-bold w-full text-center" style={{ color: P }}>
              View all pending reviews →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Server performance modal ──────────────────────────────────────────────────
const ServerPerfModal = ({ onClose }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    axiosInstance.get('/admin/server-stats')
      .then((r) => setData(r.data))
      .catch(() => toast.error('Failed to load server stats'));
  }, []);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: P }}><Server size={20} /></div>
            <h2 className="text-xl font-extrabold text-gray-900">Server Performance</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors"><X size={18} className="text-gray-500" /></button>
        </div>
        {!data ? (
          <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: P }}></div></div>
        ) : (
          <div className="space-y-3">
            <StatRow icon={<Cpu size={16} />}      label="PHP Version"   value={data.php_version}     color="#8B5CF6" />
            <StatRow icon={<Server size={16} />}   label="Laravel"       value={data.laravel_version} color={P} />
            <StatRow icon={<Database size={16} />} label="Database"      value={data.db_status}       color={data.db_status === 'Connected' ? '#10B981' : '#EF4444'} />
            <StatRow icon={<Monitor size={16} />}  label="Environment"   value={data.env}             color="#F59E0B" />
            <div className="border-t border-gray-100 my-2" />
            <StatRow icon={<Cpu size={16} />}      label="Memory (peak)" value={data.memory_peak}     color="#8B5CF6" />
            <StatRow icon={<Cpu size={16} />}      label="Memory (now)"  value={data.memory_current}  color={P} />
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2"><HardDrive size={16} className="text-gray-400" /><span className="text-sm text-gray-500">Disk Usage</span></div>
                <span className="text-sm font-bold text-gray-800">{data.disk_used_pct}% — {data.disk_free} free / {data.disk_total}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-2 rounded-full" style={{ width: `${data.disk_used_pct}%`, background: data.disk_used_pct > 80 ? '#EF4444' : P }} />
              </div>
            </div>
            <div className="border-t border-gray-100 my-2" />
            <div className="grid grid-cols-3 gap-3 pt-1">
              {[['Users', data.total_users], ['Sketchbooks', data.total_sketchbooks], ['Transactions', data.total_transactions]].map(([l, v]) => (
                <div key={l} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-black text-gray-900">{v}</p>
                  <p className="text-[10px] text-gray-400 font-medium uppercase">{l}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatRow = ({ icon, label, value, color }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2.5"><span style={{ color }}>{icon}</span><span className="text-sm text-gray-500">{label}</span></div>
    <span className="text-sm font-bold text-gray-800">{value}</span>
  </div>
);

// ── Main page ─────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { user }   = useSelector((state) => state.auth);
  const navigate   = useNavigate();
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [serverOpen, setServerOpen] = useState(false);

  useEffect(() => {
    axiosInstance.get('/admin/dashboard/stats')
      .then((r) => setStats(r.data))
      .catch(() => toast.error('Failed to load dashboard statistics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: P }} />
    </div>
  );

  if (user && !user.is_admin) return <Navigate to="/user" replace />;

  const statCards = [
    { key: 'total_users',     title: 'Total User',          icon: <Users size={20} />,     value: stats?.stat_cards?.total_users?.value     ?? '—', growth: stats?.stat_cards?.total_users?.growth     ?? 0 },
    { key: 'sketchbooks',     title: 'Sketchbook Uploaded', icon: <BookOpen size={20} />,  value: stats?.stat_cards?.sketchbooks?.value      ?? '—', growth: stats?.stat_cards?.sketchbooks?.growth      ?? 0 },
    { key: 'pending_reviews', title: 'Pending reviews',     icon: <Monitor size={20} />,   value: stats?.stat_cards?.pending_reviews?.value  ?? '—', growth: stats?.stat_cards?.pending_reviews?.growth  ?? 0 },
    { key: 'sales',           title: 'Purchases this month', icon: <Briefcase size={20} />, value: stats?.stat_cards?.sales?.value            ?? '—', growth: stats?.stat_cards?.sales?.growth            ?? 0 },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      {serverOpen && <ServerPerfModal onClose={() => setServerOpen(false)} />}
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Topbar */}
        <div className="flex justify-between items-center mb-10">
          <GlobalSearch navigate={navigate} />
          <div className="flex items-center gap-4">
            <NotificationBell navigate={navigate} />
            <div className="pl-2 border-l border-gray-200">
              {/* Avatar → admin profile page — shows initials when no real photo */}
              <button onClick={() => navigate('/admin/profile')} className="rounded-full ring-2 ring-transparent hover:ring-[#6366F1]/30 transition-all">
                <AdminAvatar
                  src={user?.avatar_url}
                  name={user?.display_name || user?.username}
                  size={44}
                  radius="rounded-full"
                  className="shadow-md border-2 border-white"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Welcome */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-1 tracking-tight">Welcome Admin</h2>
            <p className="text-gray-400 font-medium text-sm leading-relaxed">
              Here's an overview of your website performance and<br />latest activities.
            </p>
          </div>
          <button onClick={() => setServerOpen(true)}
            className="px-6 py-3 text-white rounded-xl font-bold text-sm active:scale-95 whitespace-nowrap transition-all"
            style={{ background: P, boxShadow: SH }}>
            Server performance
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-5 mb-7">
          {statCards.map(({ key, ...c }) => <StatCard key={key} {...c} />)}
        </div>

        {/* Bottom grid */}
        <div className="grid grid-cols-2 gap-6 items-start">
          <div className="flex flex-col gap-6">
            {/* Recent Sketchbook */}
            <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
              <div className="flex justify-between items-center mb-7">
                <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Recent Sketchbook</h3>
                <ViewBtn onClick={() => navigate('/admin/sketchbooks')}>View All</ViewBtn>
              </div>
              <div className="space-y-5">
                {(stats?.recent_sketchbooks ?? []).map((sb) => (
                  <div key={sb.id} className="flex items-center gap-4 group cursor-pointer"
                    onClick={() => navigate(`/admin/sketchbooks/${sb.id}`)}>
                    <AdminAvatar src={sb.avatar} name={sb.username} size={56} radius="rounded-2xl" className="shadow-sm" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 group-hover:text-[#6366F1] transition-colors truncate">{sb.title}</h4>
                      <p className="text-xs text-gray-400 font-medium truncate">@{sb.username}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[10px] text-gray-300 font-bold uppercase">{sb.time}</p>
                        {sb.review_status && (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase ${sb.review_status === 'pending' ? 'bg-amber-50 text-amber-500' : sb.review_status === 'approved' ? 'bg-emerald-50 text-emerald-500' : 'bg-red-50 text-red-400'}`}>
                            {sb.review_status}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs font-bold text-gray-700 whitespace-nowrap">{sb.likes} <span className="text-pink-400">♡</span></span>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/admin/sketchbooks/${sb.id}`); }}
                        className="px-4 py-2 text-white rounded-lg font-bold text-[10px] uppercase"
                        style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* User State */}
            <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
              <h3 className="text-lg font-extrabold text-gray-900 tracking-tight mb-7">User State</h3>
              <div className="space-y-6">
                <StateItem label="Active Users"        value={stats?.user_state?.active_users} />
                <StateItem label="Pending Reviews"     value={stats?.user_state?.pending_uploads} />
                <StateItem label="Live Listings"       value={stats?.user_state?.listings_live} />
                <StateItem label="Total Purchases"     value={stats?.user_state?.purchases_total} />
                <StateItem label="Purchase Revenue (month)" value={stats?.user_state?.earnings_month} />
                <StateItem label="Platform Fees (month)" value={stats?.user_state?.platform_fees_month} />
              </div>
            </div>
          </div>

          {/* Admin Action */}
          <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
            <div className="flex justify-between items-center mb-7">
              <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Admin Action</h3>
              <ViewBtn onClick={() => navigate('/admin/reports')}>View Sales</ViewBtn>
            </div>
            <div className="space-y-5">
              <ActionItem icon={<Flag size={18} />}          title="View Sales"              subtitle="Marketplace purchases, licenses, and platform fees"            to="/admin/reports" navigate={navigate} />
              <ActionItem icon={<Star size={18} />}          title="Review Listings"         subtitle="Approve sketchbooks listed for download sale"                  to="/admin/sketchbooks?status=pending" navigate={navigate} />
              <ActionItem icon={<CreditCard size={18} />}    title="Process Payouts"         subtitle="Send earnings and transfer payment to artist"                to="/admin/payouts" navigate={navigate} />
              <ActionItem icon={<Cpu size={18} />}           title="AI Processing Queue"     subtitle="See sketchbooks currently being processed by the AI system." to="/admin/ai-queue" navigate={navigate} />
              <ActionItem icon={<ShieldCheck size={18} />}   title="Verify Artists"          subtitle="Approve verified creator profiles."                          to="/admin/verify-artists" navigate={navigate} />
              <ActionItem icon={<MessageSquare size={18} />} title="Moderate Comments"       subtitle="Review and remove inappropriate comments."                   to="/admin/comments" navigate={navigate} />
              <ActionItem icon={<DollarSign size={18} />}    title="Manage Marketplace Fees" subtitle="Change platform commission or pricing rules."                to="/admin/marketplace-fees" navigate={navigate} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────
const ViewBtn = ({ onClick, children }) => (
  <button onClick={onClick} className="px-4 py-2 text-white rounded-xl font-bold text-xs transition-all active:scale-95"
    style={{ background: PL, boxShadow: '0 4px 12px rgba(161,163,254,0.4)' }}>
    {children}
  </button>
);

const StatCard = ({ title, icon, value, growth }) => {
  const pos = growth >= 0;
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 rounded-2xl text-white" style={{ background: P, boxShadow: SH }}>{icon}</div>
        <span className={`px-2 py-1 rounded-full text-[10px] font-extrabold ${pos ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
          {pos ? '+' : ''}{growth}%
        </span>
      </div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{title}</p>
      <h4 className="text-2xl font-black text-gray-900 tracking-tight">{value}</h4>
    </div>
  );
};

const StateItem = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <p className="text-sm font-medium text-gray-500">{label}</p>
    <p className="text-sm font-bold text-gray-900">{value}</p>
  </div>
);

// to + navigate replaces onClick so both the row AND the button navigate identically
const ActionItem = ({ icon, title, subtitle, to, navigate }) => (
  <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate(to)}>
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0 group-hover:scale-105 transition-transform"
      style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-sm font-bold text-gray-900 mb-0.5 group-hover:text-[#6366F1] transition-colors">{title}</h4>
      <p className="text-[11px] text-gray-400 font-medium leading-tight">{subtitle}</p>
    </div>
    {/* Explicit onClick on button so it navigates even if bubbling is interrupted */}
    <button
      onClick={(e) => { e.stopPropagation(); navigate(to); }}
      className="px-3 py-1.5 text-white rounded-lg font-bold text-[10px] uppercase flex-shrink-0 active:scale-95"
      style={{ background: P }}>
      Review
    </button>
  </div>
);

export default AdminDashboard;
