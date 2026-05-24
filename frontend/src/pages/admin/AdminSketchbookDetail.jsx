import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axiosInstance from '../../api/axios';
import { ArrowLeft, Heart, Eye, Tag, CheckCircle, XCircle, Clock, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6366F1';

const parseTags = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
};

const AdminSketchbookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sb, setSb]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    axiosInstance.get(`/admin/sketchbooks/${id}`)
      .then((r) => setSb(r.data))
      .catch(() => toast.error('Failed to load sketchbook'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleReview = async (status) => {
    setReviewing(true);
    try {
      await axiosInstance.patch(`/admin/sketchbooks/${id}/review`, { status });
      toast.success(`Sketchbook ${status}`);
      setSb((prev) => ({ ...prev, review_status: status }));
    } catch {
      toast.error('Failed to update status');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: P }}></div>
      </main>
    </div>
  );

  if (!sb) return null;

  const statusConfig = {
    pending:  { label: 'Pending Review', bg: 'bg-amber-50',   text: 'text-amber-600',  icon: <Clock size={14} /> },
    approved: { label: 'Approved',       bg: 'bg-emerald-50', text: 'text-emerald-600',icon: <CheckCircle size={14} /> },
    rejected: { label: 'Rejected',       bg: 'bg-red-50',     text: 'text-red-500',    icon: <XCircle size={14} /> },
  };
  const sc = statusConfig[sb.review_status] || statusConfig.pending;

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        {/* Back button */}
        <button onClick={() => navigate('/admin/sketchbooks')} className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors mb-8">
          <ArrowLeft size={16} /> Back to Sketchbooks
        </button>

        <div className="grid grid-cols-3 gap-6">
          {/* Left: info */}
          <div className="col-span-1 flex flex-col gap-5">
            {/* Cover */}
            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
              <div className="w-full aspect-square rounded-2xl overflow-hidden mb-5 flex items-center justify-center" style={{ background: sb.cover_color || P }}>
                {sb.cover_image
                  ? <img src={sb.cover_image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                  : <span className="text-white/80 font-black" style={{ fontSize: '20%' }}>{sb.title?.[0]?.toUpperCase()}</span>
                }
              </div>
              <h2 className="text-xl font-extrabold text-gray-900 mb-1">{sb.title}</h2>
              {sb.description && <p className="text-sm text-gray-400 leading-relaxed">{sb.description}</p>}
            </div>

            {/* Artist */}
            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
              <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-4">Artist</h3>
              <div className="flex items-center gap-3">
                <img src={sb.user?.avatar_url || 'https://i.pravatar.cc/60'} alt="" className="w-12 h-12 rounded-2xl object-cover" />
                <div>
                  <p className="font-bold text-gray-900">{sb.user?.display_name || sb.user?.username}</p>
                  <p className="text-sm text-gray-400">@{sb.user?.username}</p>
                </div>
              </div>
            </div>

                {sb.is_for_sale && (
                  <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
                    <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-4">Marketplace Listing</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Personal license</span>
                        <span className="font-bold text-gray-900">{sb.price_personal != null ? `${Number(sb.price_personal).toFixed(2)} MAD` : '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Commercial license</span>
                        <span className="font-bold text-gray-900">{sb.price_commercial != null ? `${Number(sb.price_commercial).toFixed(2)} MAD` : '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total purchases</span>
                        <span className="font-bold text-gray-900">{sb.purchase_count ?? sb.total_sales ?? 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Purchase revenue</span>
                        <span className="font-bold text-gray-900">{sb.purchase_revenue ?? '—'}</span>
                      </div>
                    </div>
                    {sb.marketplace_description && (
                      <p className="mt-4 text-xs text-gray-500 leading-relaxed border-t border-gray-100 pt-3">{sb.marketplace_description}</p>
                    )}
                    <p className="mt-3 text-[11px] text-gray-400">Buyers get PDF/ZIP download + license. Online reading stays free.</p>
                  </div>
                )}

                {/* Stats */}
            <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
              <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-4">Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400"><Heart size={15} /><span className="text-sm">Likes</span></div>
                  <span className="font-bold text-gray-900">{(sb.likes_count ?? 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400"><Eye size={15} /><span className="text-sm">Views</span></div>
                  <span className="font-bold text-gray-900">{(sb.views_count ?? 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400"><Eye size={15} /><span className="text-sm">Pages</span></div>
                  <span className="font-bold text-gray-900">{sb.pages?.length ?? 0}</span>
                </div>
                {sb.is_for_sale && (
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-gray-400"><DollarSign size={15} /><span className="text-sm">Listed</span></div>
                    <span className="font-bold text-indigo-600 text-xs">For sale</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {parseTags(sb.technique_tags).length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
                <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2"><Tag size={14} />Techniques</h3>
                <div className="flex flex-wrap gap-2">
                  {parseTags(sb.technique_tags).map((t) => (
                    <span key={t} className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: '#EEF2FF', color: P }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: pages + review actions */}
          <div className="col-span-2 flex flex-col gap-5">
            {/* Review panel */}
            <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-extrabold text-gray-900">Review Decision</h3>
                <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${sc.bg} ${sc.text}`}>
                  {sc.icon}{sc.label}
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-6">Submitted {sb.created_at} · Visibility: <strong className="text-gray-600">{sb.visibility}</strong></p>
              <div className="flex gap-3">
                <button
                  disabled={sb.review_status === 'approved' || reviewing}
                  onClick={() => handleReview('approved')}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: '#10B981', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                >
                  ✓ Approve Sketchbook
                </button>
                <button
                  disabled={sb.review_status === 'rejected' || reviewing}
                  onClick={() => handleReview('rejected')}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: '#EF4444', boxShadow: '0 4px 12px rgba(239,68,68,0.3)' }}
                >
                  ✕ Reject Sketchbook
                </button>
                {sb.review_status !== 'pending' && (
                  <button
                    disabled={reviewing}
                    onClick={() => handleReview('pending')}
                    className="px-6 py-3 rounded-xl text-sm font-bold transition-all"
                    style={{ background: '#FEF3C7', color: '#D97706' }}
                  >
                    Reset to Pending
                  </button>
                )}
              </div>
            </div>

            {/* Pages grid */}
            <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
              <h3 className="text-lg font-extrabold text-gray-900 mb-6">Pages ({sb.pages?.length ?? 0})</h3>
              {!sb.pages?.length ? (
                <div className="text-center py-12 text-gray-300">
                  <Eye size={32} className="mx-auto mb-2" />
                  <p className="text-sm">No pages uploaded yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {sb.pages.map((page) => (
                    <div key={page.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100 relative group">
                      {page.image_url ? (
                        <img src={page.thumbnail || page.image_url} alt={`Page ${page.order_index + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Eye size={20} />
                        </div>
                      )}
                      <div className="absolute bottom-1.5 left-1.5">
                        <span className="bg-black/50 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{page.order_index + 1}</span>
                      </div>
                      {page.ai_status === 'completed' && (
                        <div className="absolute top-1.5 right-1.5">
                          <span className="bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">AI</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSketchbookDetail;
