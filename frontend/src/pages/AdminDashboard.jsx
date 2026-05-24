import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import AdminAvatar from '../components/admin/AdminAvatar';
import {
  Users, Monitor, Briefcase, CreditCard, 
  ShieldCheck, MessageSquare, DollarSign, Clock, ShoppingCart, 
  Cpu, LayoutGrid, ChevronRight, AlertCircle, ArrowUpRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const P  = '#6f63ff'; // Primary color from User Dashboard

// ── Dashboard Components ───────────────────────────────────────────────────

const ActionQueue = React.memo(({ counts, navigate }) => {
  const items = useMemo(() => [
    { label: 'Pending Reviews', count: counts?.pending_reviews, icon: <Clock size={16} />, path: '/admin/sketchbooks?status=pending', color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Failed AI Pages', count: counts?.failed_ai, icon: <AlertCircle size={16} />, path: '/admin/ai-queue?status=failed', color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Unverified Artists', count: counts?.unverified_artists, icon: <ShieldCheck size={16} />, path: '/admin/verify-artists', color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { label: 'Pending Payouts', count: counts?.pending_payouts, icon: <CreditCard size={16} />, path: '/admin/payouts', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ], [counts]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight mb-6">Action Queue</h3>
      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => (
          <button 
            key={item.label}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-start p-4 rounded-2xl border border-gray-50 hover:border-indigo-100 hover:shadow-md transition-all text-left bg-gray-50/30 group"
          >
            <div className={`p-2 rounded-xl ${item.bg} ${item.color} mb-3 group-hover:scale-110 transition-transform`}>
              {item.icon}
            </div>
            <p className="text-2xl font-black text-gray-900">{item.count ?? 0}</p>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
});

const RecentPurchases = React.memo(({ purchases, navigate }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Recent Purchases</h3>
        <button onClick={() => navigate('/admin/sales')} className="text-xs font-bold text-indigo-600 hover:underline">View Ledger</button>
      </div>
      <div className="space-y-4">
        {(purchases ?? []).length === 0 ? (
          <p className="text-center py-4 text-sm text-gray-400">No recent purchases</p>
        ) : purchases.map((p) => (
          <div key={p.id} className="flex items-center gap-4 p-3 rounded-[22px] hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-[#6f63ff]/10 flex items-center justify-center text-[#6f63ff] flex-shrink-0">
              <ShoppingCart size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{p.sketchbook_title}</p>
              <p className="text-[11px] text-gray-400">
                {p.buyer_name} · <span className="capitalize">{p.license_type}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-gray-900">{p.amount_mad} MAD</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase">{p.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

const ToolLink = React.memo(({ icon, title, to, navigate }) => (
  <button 
    onClick={() => navigate(to)}
    className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-indigo-50/50 transition-all text-gray-600 hover:text-indigo-600 group"
  >
    <div className="flex items-center gap-3">
      <span className="text-gray-400 group-hover:text-indigo-600">{icon}</span>
      <span className="text-sm font-bold">{title}</span>
    </div>
    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
  </button>
));

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    axiosInstance.get('/admin/dashboard/stats')
      .then((r) => {
        if (isMounted) setStats(r.data);
      })
      .catch(() => toast.error('Failed to load dashboard statistics'))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const kpis = useMemo(() => [
    { label: 'Total Users', value: stats?.stat_cards?.total_users?.value, icon: <Users size={20} />, growth: stats?.stat_cards?.total_users?.growth },
    { label: 'Live Listings', value: stats?.user_state?.listings_live, icon: <LayoutGrid size={20} />, growth: null },
    { label: 'Pending Reviews', value: stats?.stat_cards?.pending_reviews?.value, icon: <Monitor size={20} />, growth: stats?.stat_cards?.pending_reviews?.growth },
    { label: 'Monthly Purchases', value: stats?.user_state?.earnings_month, icon: <Briefcase size={20} />, growth: stats?.stat_cards?.sales?.growth, isMAD: true },
  ], [stats]);

  const handleNavigate = useCallback((path) => navigate(path), [navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: P }} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="mb-8 p-8 bg-[#6f63ff] rounded-[30px] text-white relative overflow-hidden shadow-xl shadow-[#6f63ff]/20">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2">Platform Overview</h2>
          <p className="text-white/80 font-medium max-w-md">
            Monitoring health, moderation, and marketplace performance. 
            <span className="block mt-1 font-bold text-white">Reading free · Purchase = download + license</span>
          </p>
        </div>
        <div className="absolute right-[-20px] top-[-20px] opacity-10 rotate-12">
          <LayoutGrid size={240} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-[22px] p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 rounded-2xl bg-[#6f63ff]/10 text-[#6f63ff] group-hover:bg-[#6f63ff] group-hover:text-white transition-colors">
                {kpi.icon}
              </div>
              {kpi.growth !== null && (
                <span className={`text-[11px] font-black px-2 py-1 rounded-full ${kpi.growth >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {kpi.growth >= 0 ? '+' : ''}{kpi.growth}%
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{kpi.label}</p>
            <h4 className="text-2xl font-black text-gray-900 tracking-tight">
              {kpi.value ?? '0'}{kpi.isMAD ? ' MAD' : ''}
            </h4>
          </div>
        ))}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 units) */}
        <div className="lg:col-span-8 space-y-8">
          <ActionQueue counts={stats?.action_queue} navigate={handleNavigate} />

          {/* Recent Sketchbooks */}
          <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Priority Reviews</h3>
                <p className="text-xs text-gray-400 font-medium">Recently uploaded sketchbooks awaiting content review.</p>
              </div>
              <button 
                onClick={() => handleNavigate('/admin/sketchbooks')}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#6f63ff]/10 text-[#6f63ff] rounded-xl text-xs font-bold hover:bg-[#6f63ff] hover:text-white transition-all active:scale-95"
              >
                Full Queue <ChevronRight size={14} />
              </button>
            </div>

            <div className="space-y-4">
              {(stats?.recent_sketchbooks ?? []).length === 0 ? (
                <p className="text-center py-8 text-sm text-gray-400 bg-gray-50/50 rounded-2xl">No pending reviews</p>
              ) : stats.recent_sketchbooks.map((sb) => (
                <div key={sb.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
                  onClick={() => handleNavigate(`/admin/sketchbooks/${sb.id}`)}>
                  <AdminAvatar src={sb.avatar} name={sb.username} size={48} radius="rounded-2xl" />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">{sb.title}</h4>
                    <p className="text-xs text-gray-400 font-medium">@{sb.username} · {sb.time}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-500 whitespace-nowrap bg-gray-100 px-2.5 py-1 rounded-lg">
                      {sb.review_status}
                    </span>
                    <button className="p-2 text-white rounded-xl" style={{ background: P, boxShadow: '0 4px 12px rgba(111,99,255,0.35)' }}>
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 units) */}
        <div className="lg:col-span-4 space-y-8">
          <RecentPurchases purchases={stats?.recent_purchases} navigate={handleNavigate} />

          {/* Quick Actions */}
          <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
            <h3 className="text-lg font-extrabold text-gray-900 tracking-tight mb-6">Internal Tools</h3>
            <div className="space-y-2">
              <ToolLink icon={<ShieldCheck size={18} />} title="Moderation Rules" to="/admin/settings" navigate={handleNavigate} />
              <ToolLink icon={<DollarSign size={18} />} title="Pricing Config" to="/admin/marketplace-fees" navigate={handleNavigate} />
              <ToolLink icon={<MessageSquare size={18} />} title="Report Logs" to="/admin/comments" navigate={handleNavigate} />
              <ToolLink icon={<Cpu size={18} />} title="AI Debugger" to="/admin/ai-queue" navigate={handleNavigate} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
