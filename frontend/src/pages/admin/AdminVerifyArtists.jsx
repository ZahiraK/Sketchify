import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import AdminAvatar from '../../components/admin/AdminAvatar';
import AdminSelect from '../../components/admin/AdminSelect';
import axiosInstance from '../../api/axios';
import {
  Search, Shield, CheckCircle, XCircle, Users,
  ChevronLeft, ChevronRight, Twitter, Instagram, Globe,
  X, Trash2, BookOpen, Calendar, MapPin, Mail, Tag,
} from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';
import { toast } from 'react-hot-toast';
import { useAdminT } from '../../utils/adminI18n';

const FILTER_VALUES = ['unverified', 'verified', 'all'];

const AdminVerifyArtists = () => {
  const { ta } = useAdminT();
  const [data, setData]         = useState([]);
  const [summary, setSummary]   = useState({});
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('unverified');
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal]       = useState(0);
  const [acting, setActing]     = useState(null);
  const [infoArtist, setInfoArtist] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filterOptions = useMemo(() => FILTER_VALUES.map((value) => ({
    value,
    label: ta(`verifyArtists.filters.${value}`),
  })), [ta]);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/verify-artists', {
        params: { filter, search: debouncedSearch || undefined, page },
      });
      setData(res.data.data);
      setSummary(res.data.summary);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [filter, debouncedSearch, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action, username) => {
    setActing(id + action);
    try {
      await axiosInstance.patch(`/admin/verify-artists/${id}`, { action });
      const toastKeys = { verify: 'verifyArtists.toast.verified', reject: 'verifyArtists.toast.rejected', delete: 'verifyArtists.toast.deleted' };
      toast.success(`${ta(toastKeys[action] ?? '')} — @${username}`);
      if (action === 'delete') setDeleteTarget(null);
      fetchData();
    } catch { toast.error(ta('common.actionFailed')); }
    finally { setActing(null); }
  };

  return (
    <div className="">

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-5">
              <Trash2 size={28} className="text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-[#0F172A] mb-2">{ta('verifyArtists.deleteModal.title')}</h3>
            <p className="text-sm text-gray-400 mb-6">
              {ta('verifyArtists.deleteModal.body', { username: deleteTarget.username })}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                {ta('common.cancel')}
              </button>
              <button
                disabled={acting === deleteTarget.id + 'delete'}
                onClick={() => handleAction(deleteTarget.id, 'delete', deleteTarget.username)}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50">
                {acting === deleteTarget.id + 'delete' ? ta('common.deleting') : ta('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('verifyArtists.title')}</h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('verifyArtists.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-7">
        <SCard icon={<Users size={20} />} label={ta('verifyArtists.summary.totalArtists')} value={summary.total_artists} color={P} />
        <SCard icon={<Shield size={20} />} label={ta('verifyArtists.summary.verified')} value={summary.verified} color="#10B981" />
        <SCard icon={<XCircle size={20} />} label={ta('verifyArtists.summary.unverified')} value={summary.unverified} color="#F59E0B" />
      </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-5 flex items-center gap-3 flex-wrap">
          <AdminSelect
            value={filter}
            onChange={(v) => { setFilter(v); setPage(1); }}
            options={filterOptions}
            placeholder={ta('select.filter')}
          />
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder={ta('verifyArtists.searchPlaceholder')}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20" />
          </div>
          <span className="ml-auto text-xs text-gray-400">{ta('common.artistsTotal', { count: total })}</span>
        </div>

        <div className="flex gap-5 items-start">
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="text-center py-16 text-gray-400 text-sm">{ta('common.loading')}</div>
            ) : data.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <Shield size={36} className="mx-auto mb-2 text-emerald-400" />
                <p className="text-gray-400 text-sm">{ta('verifyArtists.empty')}</p>
              </div>
            ) : (
              <div className={`grid gap-5 ${infoArtist ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {data.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => setInfoArtist((prev) => prev?.id === a.id ? null : a)}
                    className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all cursor-pointer ${infoArtist?.id === a.id ? 'border-[#6366F1]/40 ring-2 ring-[#6366F1]/20' : 'border-gray-50'}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <AdminAvatar src={a.avatar_url} name={a.display_name || a.username} size={48} radius="rounded-2xl" />
                          {a.is_verified && (
                            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                              <CheckCircle size={11} className="text-white" />
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-[#0F172A] truncate max-w-[120px]">{a.display_name || a.username}</p>
                          <p className="text-xs text-gray-400">@{a.username}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${a.is_verified ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        {a.is_verified ? ta('verifyArtists.badges.verified') : ta('verifyArtists.badges.pending')}
                      </span>
                    </div>

                    {a.bio && <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">{a.bio}</p>}

                    <div className="flex items-center gap-2 text-[11px] text-gray-400 mb-4 flex-wrap">
                      {a.art_style && <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full font-bold">{a.art_style}</span>}
                      <span>{ta('common.books', { count: a.sketchbooks_count })}</span>
                      <span className="capitalize">{a.account_plan}</span>
                    </div>

                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {!a.is_verified ? (
                        <button
                          disabled={acting === a.id + 'verify'}
                          onClick={() => handleAction(a.id, 'verify', a.username)}
                          className="flex-1 py-2 rounded-xl text-xs font-bold text-white transition-all active:scale-95 disabled:opacity-50"
                          style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
                          <Shield size={11} className="inline mr-1" />{ta('verifyArtists.actions.verify')}
                        </button>
                      ) : (
                        <button
                          disabled={acting === a.id + 'reject'}
                          onClick={() => handleAction(a.id, 'reject', a.username)}
                          className="flex-1 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50">
                          {ta('verifyArtists.actions.unverify')}
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteTarget(a)}
                        className="py-2 px-3 rounded-xl text-xs font-bold bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                        title={ta('verifyArtists.actions.deleteArtist')}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {lastPage > 1 && !loading && (
              <div className="flex items-center justify-between mt-5 bg-white rounded-2xl px-6 py-4 border border-gray-100 shadow-sm">
                <p className="text-xs text-gray-400">{ta('common.artistsTotal', { count: total })}</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} className="text-gray-500" /></button>
                  <span className="text-xs font-bold text-gray-700">{page} / {lastPage}</span>
                  <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} className="text-gray-500" /></button>
                </div>
              </div>
            )}
          </div>

          {infoArtist && (
            <div className="w-[340px] flex-shrink-0 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm sticky top-5">
              <div className="flex justify-between items-start mb-5">
                <h3 className="text-[14px] font-bold text-[#0F172A]">{ta('verifyArtists.detail.title')}</h3>
                <button onClick={() => setInfoArtist(null)} className="p-1.5 rounded-xl hover:bg-gray-100 transition-colors"><X size={16} className="text-gray-400" /></button>
              </div>

              <div className="flex items-center gap-3 mb-5 pb-5 border-b border-gray-100">
                <AdminAvatar src={infoArtist.avatar_url} name={infoArtist.display_name || infoArtist.username} size={56} radius="rounded-2xl" />
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-[13px] font-semibold text-[#0F172A]">{infoArtist.display_name || infoArtist.username}</h4>
                    {infoArtist.is_verified && <CheckCircle size={14} className="text-emerald-500" />}
                  </div>
                  <p className="text-xs text-gray-400 mb-1.5">@{infoArtist.username}</p>
                  {infoArtist.art_style && (
                    <div className="flex items-center gap-1.5">
                      <Tag size={11} className="text-indigo-400" />
                      <span className="text-[11px] font-bold text-indigo-600">{ta('verifyArtists.detail.artStyle')}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600">{infoArtist.art_style}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 mb-4">
                <InfoRow icon={<Mail size={13} />} label={ta('verifyArtists.detail.email')} value={infoArtist.email || ta('common.emptyDash')} />
                <InfoRow icon={<Calendar size={13} />} label={ta('verifyArtists.detail.joined')} value={infoArtist.joined} />
                <InfoRow icon={<MapPin size={13} />} label={ta('verifyArtists.detail.location')} value={infoArtist.location || ta('common.emptyDash')} />
                <InfoRow icon={<BookOpen size={13} />} label={ta('verifyArtists.detail.sketchbooks')} value={ta('common.published', { count: infoArtist.sketchbooks_count })} />
              </div>

              {infoArtist.bio && (
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{ta('verifyArtists.detail.bio')}</p>
                  <p className="text-xs text-gray-600 leading-relaxed">{infoArtist.bio}</p>
                </div>
              )}

              {infoArtist.social_links && Object.keys(infoArtist.social_links).length > 0 && (
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  {infoArtist.social_links?.twitter && (
                    <a href={infoArtist.social_links.twitter} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1 bg-sky-50 text-sky-500 rounded-full text-xs font-bold hover:bg-sky-100 transition-colors">
                      <Twitter size={11} /> {ta('verifyArtists.social.twitter')}
                    </a>
                  )}
                  {infoArtist.social_links?.instagram && (
                    <a href={infoArtist.social_links.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-pink-500 rounded-full text-xs font-bold hover:bg-pink-100 transition-colors">
                      <Instagram size={11} /> {ta('verifyArtists.social.instagram')}
                    </a>
                  )}
                  {infoArtist.social_links?.website && (
                    <a href={infoArtist.social_links.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-500 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors">
                      <Globe size={11} /> {ta('verifyArtists.social.website')}
                    </a>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                {!infoArtist.is_verified ? (
                  <button
                    disabled={acting === infoArtist.id + 'verify'}
                    onClick={() => { handleAction(infoArtist.id, 'verify', infoArtist.username); setInfoArtist(null); }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-95 disabled:opacity-50"
                    style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
                    <Shield size={12} className="inline mr-1" />{ta('verifyArtists.actions.verifyArtist')}
                  </button>
                ) : (
                  <button
                    disabled={acting === infoArtist.id + 'reject'}
                    onClick={() => { handleAction(infoArtist.id, 'reject', infoArtist.username); setInfoArtist(null); }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50">
                    {ta('verifyArtists.actions.unverify')}
                  </button>
                )}
                <button
                  onClick={() => { setDeleteTarget(infoArtist); setInfoArtist(null); }}
                  className="py-2.5 px-3 rounded-xl text-xs font-bold bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div><p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p><p className="text-2xl font-black text-gray-900">{value ?? '—'}</p></div>
  </div>
);

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5">
    <span className="text-gray-400 flex-shrink-0">{icon}</span>
    <div>
      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{label}</p>
      <p className="text-xs font-semibold text-gray-700 truncate">{value}</p>
    </div>
  </div>
);

export default AdminVerifyArtists;
