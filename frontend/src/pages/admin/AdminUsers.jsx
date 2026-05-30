import React, { useState, useEffect, useCallback } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import { useSearchParams } from 'react-router-dom';
import AdminAvatar from '../../components/admin/AdminAvatar';
import AdminSelect from '../../components/admin/AdminSelect';
import axiosInstance from '../../api/axios';
import useDebounce from '../../hooks/useDebounce';
import { Search, Users, Palette, ShieldCheck, Crown, ChevronLeft, ChevronRight, Tag, Shield, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';


const ROLES = [
  { label: 'All',     value: '' },
  { label: 'Artists', value: 'artist' },
  { label: 'Users',   value: 'user' },
];

const AdminUsers = () => {
  const [searchParams] = useSearchParams();

  const [data, setData]           = useState([]);
  const [summary, setSummary]     = useState({});
  const [tags, setTags]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [role, setRole]           = useState(searchParams.get('role') || '');
  const [technique, setTechnique] = useState('');
  const [page, setPage]           = useState(1);
  const [lastPage, setLastPage]   = useState(1);
  const [total, setTotal]         = useState(0);
  const [acting, setActing]       = useState(null);

  useEffect(() => {
    axiosInstance.get('/admin/art-styles').then((r) => setTags(r.data.styles)).catch(() => {});
  }, []);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/users', {
        params: { search: debouncedSearch || undefined, role: role || undefined, technique: technique || undefined, page },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [debouncedSearch, role, technique, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action, username) => {
    setActing(id + action);
    try {
      if (action === 'verify' || action === 'reject' || action === 'delete') {
        await axiosInstance.patch(`/admin/verify-artists/${id}`, { action });
      } else {
        await axiosInstance.patch(`/admin/users/${id}/ban`, { action });
      }
      
      const labels = { verify: '✓ Verified', reject: 'Unverified', delete: 'Deleted', ban: 'Banned', unban: 'Unbanned', warn: 'Warned' };
      toast.success(`${labels[action] ?? action} — @${username}`);
      fetchData();
    } catch { toast.error('Action failed'); }
    finally { setActing(null); }
  };

  // Build art style options for AdminSelect
  const styleOptions = [
    { value: '', label: 'All styles' },
    ...tags.map((t) => ({ value: t, label: t })),
  ];

  const headers = role === 'artist'
    ? ['User', 'Email', 'Verified', 'Plan', 'Sketchbooks', 'Joined', 'Actions']
    : ['User', 'Email', 'Role', 'Plan', 'Sketchbooks', 'Joined'];

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">Users</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">Manage all registered users and artists.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
        <SummaryCard icon={<Users size={20} />}       label="Total Users"  value={summary.total}    color={P} />
        <SummaryCard icon={<Palette size={20} />}     label="Artists"      value={summary.artists}  color="#8B5CF6" />
        <SummaryCard icon={<ShieldCheck size={20} />} label="Verified"     value={summary.verified} color="#10B981" />
        <SummaryCard icon={<Crown size={20} />}       label="Premium Plan" value={summary.premium}  color="#F59E0B" />
      </div>

        {/* Filters */}
        <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm mb-5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by name or email…"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
              {ROLES.map((r) => (
                <button key={r.value} onClick={() => { setRole(r.value); setPage(1); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                  style={role === r.value
                    ? { background: P, color: '#fff', boxShadow: `0 4px 12px ${P}40` }
                    : { background: '#F3F4F6', color: '#6B7280' }}>
                  {r.label}
                </button>
              ))}
            </div>
            {/* Art Style filter — inline, only when Artists selected */}
            {role === 'artist' && tags.length > 0 && (
              <div className="flex items-center gap-2">
                <Tag size={14} className="text-gray-400 flex-shrink-0" />
                <span className="text-xs text-gray-400 font-medium whitespace-nowrap">Art Style:</span>
                <AdminSelect
                  value={technique}
                  onChange={(v) => { setTechnique(v); setPage(1); }}
                  options={styleOptions}
                  placeholder="All styles"
                />
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-[22px] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {headers.map((h, i) => (
                    <th key={i} className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest px-5 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={headers.length} className="text-center py-16 text-gray-400 text-sm">Loading…</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={headers.length} className="text-center py-16 text-gray-400 text-sm">No users found.</td></tr>
              ) : data.map((u) => (
                <tr key={u.id} className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${u.is_banned ? 'bg-red-50/30' : ''}`}>
                  {/* User */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <AdminAvatar src={u.avatar_url} name={u.display_name || u.username} size={36} />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-900">{u.display_name || u.username}</p>
                          {u.is_banned && <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-red-500 text-white uppercase">Banned</span>}
                          {u.is_artist && u.art_style && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                              {u.art_style}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">@{u.username}</p>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-5 py-4 text-sm text-gray-500">{u.email}</td>

                  {/* Artist-specific columns */}
                  {role === 'artist' ? (
                    <>

                      {/* Verified badge */}
                      <td className="px-5 py-4">
                        {u.is_verified
                          ? <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600"><ShieldCheck size={11} />Verified</span>
                          : <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600">Pending</span>}
                      </td>

                      {/* Plan */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${u.account_plan === 'premium' ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                          {u.account_plan}
                        </span>
                      </td>

                      {/* Sketchbooks */}
                      <td className="px-5 py-4 text-sm font-semibold text-gray-700">{u.sketchbooks_count}</td>

                      {/* Joined */}
                      <td className="px-5 py-4 text-sm text-gray-400">{u.joined}</td>

                      {/* Actions — verify / unverify / ban */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {u.is_verified ? (
                            <button
                              disabled={acting === u.id + 'reject'}
                              onClick={() => handleAction(u.id, 'reject', u.username)}
                              className="px-2 py-1.5 rounded-lg text-[10px] font-bold bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                              title="Unverify Artist">
                              <XCircle size={12} />
                            </button>
                          ) : (
                            <button
                              disabled={acting === u.id + 'verify'}
                              onClick={() => handleAction(u.id, 'verify', u.username)}
                              className="px-2 py-1.5 rounded-lg text-[10px] font-bold text-white transition-colors disabled:opacity-50"
                              style={{ background: P }}
                              title="Verify Artist">
                              <Shield size={12} />
                            </button>
                          )}
                          
                          <button
                            disabled={acting === u.id + 'warn'}
                            onClick={() => handleAction(u.id, 'warn', u.username)}
                            className="px-2 py-1.5 rounded-lg text-[10px] font-bold text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors disabled:opacity-50"
                            title="Warn User">
                            Warn
                          </button>

                          {u.is_banned ? (
                            <button
                              disabled={acting === u.id + 'unban'}
                              onClick={() => handleAction(u.id, 'unban', u.username)}
                              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors disabled:opacity-50">
                              Unban
                            </button>
                          ) : (
                            <button
                              disabled={acting === u.id + 'ban'}
                              onClick={() => handleAction(u.id, 'ban', u.username)}
                              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50">
                              Ban
                            </button>
                          )}
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      {/* Role */}
                      <td className="px-5 py-4"><RoleBadge user={u} /></td>
                      {/* Plan */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${u.account_plan === 'premium' ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                          {u.account_plan}
                        </span>
                      </td>
                      {/* Sketchbooks */}
                      <td className="px-5 py-4 text-sm font-semibold text-gray-700">{u.sketchbooks_count}</td>
                      {/* Joined */}
                      <td className="px-5 py-4 text-sm text-gray-400">{u.joined}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-50">
            <p className="text-xs text-gray-400">{total} users total</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
              <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
              <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
            </div>
          </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-[22px] p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const RoleBadge = ({ user }) => {
  if (user.is_admin)  return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-500">Admin</span>;
  if (user.is_artist) return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-600">Artist</span>;
  return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-500">User</span>;
};

export default AdminUsers;
