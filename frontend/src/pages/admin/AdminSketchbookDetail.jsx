import React, { useState, useEffect } from "react";
import { ADMIN_BRAND as P } from "../../components/admin/adminTheme";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../api/axios";
import {
  ArrowLeft, Heart, Eye, Tag, DollarSign, ExternalLink,
  EyeOff, RotateCcw, ShoppingBag, MessageSquare, MessageSquareOff, Cpu,
} from "lucide-react";
import { toast } from "react-hot-toast";
import AdminAvatar from "../../components/admin/AdminAvatar";

const parseTags = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
};

const AdminSketchbookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sb, setSb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = () => {
    setLoading(true);
    axiosInstance.get(`/admin/sketchbooks/${id}`)
      .then((r) => setSb(r.data))
      .catch(() => toast.error("Failed to load sketchbook"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const moderate = async (action) => {
    if (action === "hide") {
      const reason = window.prompt("Reason for hiding (optional):") || "Hidden by admin";
      if (!window.confirm("Hide this sketchbook from public view and unlist it?")) return;
      setActing(true);
      try {
        const r = await axiosInstance.patch(`/admin/sketchbooks/${id}/moderate`, { action, reason });
        toast.success(r.data.message);
        load();
      } catch { toast.error("Action failed"); }
      finally { setActing(false); }
      return;
    }

    setActing(true);
    try {
      const r = await axiosInstance.patch(`/admin/sketchbooks/${id}/moderate`, { action });
      toast.success(r.data.message);
      load();
    } catch { toast.error("Action failed"); }
    finally { setActing(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: P }} />
      </div>
    );
  }

  if (!sb) return null;

  const isHidden = sb.review_status === "rejected";
  const ai = sb.ai_summary || {};

  return (
    <>
      <button
        onClick={() => navigate("/admin/sketchbooks")}
        className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft size={16} /> Back to Sketchbooks
      </button>

      <div className="mb-6 flex flex-wrap gap-2">
        {sb.reader_url && (
          <Link to={sb.reader_url} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold bg-gray-100 text-gray-700 hover:bg-gray-200">
            <ExternalLink size={14} /> View reader
          </Link>
        )}
        {sb.listing_url && (
          <Link to={sb.listing_url} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100">
            <ShoppingBag size={14} /> View listing
          </Link>
        )}
        {sb.profile_url && (
          <Link to={sb.profile_url} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold bg-gray-100 text-gray-700 hover:bg-gray-200">
            <ExternalLink size={14} /> Artist profile
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 flex flex-col gap-5">
          <div className={`${adminCard()} p-6`}>
            <div className="w-full aspect-square rounded-2xl overflow-hidden mb-5 flex items-center justify-center" style={{ background: sb.cover_color || P }}>
              {sb.cover_image
                ? <img src={sb.cover_image} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
                : <span className="text-white/80 font-black" style={{ fontSize: "20%" }}>{sb.title?.[0]?.toUpperCase()}</span>}
            </div>
            <h2 className="text-lg font-bold text-[#0F172A] mb-1">{sb.title}</h2>
            {sb.description && <p className="text-sm text-gray-400 leading-relaxed">{sb.description}</p>}
          </div>

          <div className={`${adminCard()} p-6`}>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Artist</h3>
            <div className="flex items-center gap-3">
              <AdminAvatar src={sb.user?.avatar_url} name={sb.user?.display_name || sb.user?.username} size={48} radius="rounded-2xl" />
              <div>
                <p className="font-bold text-gray-900">{sb.user?.display_name || sb.user?.username}</p>
                <p className="text-sm text-gray-400">@{sb.user?.username}</p>
              </div>
            </div>
          </div>

          {sb.is_for_sale && (
            <div className={`${adminCard()} p-6`}>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Marketplace Listing</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">Personal</span><span className="font-bold">{sb.price_personal != null ? `${Number(sb.price_personal).toFixed(2)} MAD` : "—"}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Commercial</span><span className="font-bold">{sb.price_commercial != null ? `${Number(sb.price_commercial).toFixed(2)} MAD` : "—"}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Purchases</span><span className="font-bold">{sb.purchase_count ?? 0}</span></div>
              </div>
            </div>
          )}

          <div className={`${adminCard()} p-6`}>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Stats</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Visibility</span><span className="font-bold capitalize">{sb.visibility}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Comments</span><span className="font-bold">{sb.allow_comments ? "Enabled" : "Disabled"}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Likes</span><span className="font-bold">{(sb.likes_count ?? 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Views</span><span className="font-bold">{(sb.views_count ?? 0).toLocaleString()}</span></div>
            </div>
          </div>

          {parseTags(sb.technique_tags).length > 0 && (
            <div className={`${adminCard()} p-6`}>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2"><Tag size={14} />AI Tags</h3>
              <div className="flex flex-wrap gap-2">
                {parseTags(sb.technique_tags).map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: "#EEF2FF", color: P }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="col-span-2 flex flex-col gap-5">
          <div className={`${adminCard()} p-6`}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A]">Admin Actions</h3>
                <p className="text-[12px] text-[#8895A6] mt-1">Content is live after AI validation. Use these only when needed.</p>
              </div>
              {isHidden && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-600">Hidden</span>
              )}
            </div>

            {isHidden && sb.admin_hidden_reason && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-[12px] text-red-800">
                <strong>Hidden reason:</strong> {sb.admin_hidden_reason}
                {sb.admin_hidden_at && <span className="block text-red-600/70 mt-1">{sb.admin_hidden_at}</span>}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {!isHidden ? (
                <ActionBtn icon={EyeOff} label="Hide" color="#EF4444" onClick={() => moderate("hide")} disabled={acting} />
              ) : (
                <ActionBtn icon={RotateCcw} label="Restore" color="#10B981" onClick={() => moderate("restore")} disabled={acting} />
              )}
              {sb.is_for_sale && (
                <ActionBtn icon={ShoppingBag} label="Unlist" color="#6B7280" onClick={() => moderate("unlist")} disabled={acting} />
              )}
              {sb.allow_comments ? (
                <ActionBtn icon={MessageSquareOff} label="Disable comments" color="#F59E0B" onClick={() => moderate("disable_comments")} disabled={acting} />
              ) : (
                <ActionBtn icon={MessageSquare} label="Enable comments" color="#10B981" onClick={() => moderate("enable_comments")} disabled={acting} />
              )}
              {ai.failed > 0 && (
                <button type="button" onClick={() => navigate("/admin/ai-queue?status=failed")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold bg-amber-50 text-amber-700 hover:bg-amber-100">
                  <Cpu size={14} /> {ai.failed} failed page(s)
                </button>
              )}
            </div>
          </div>

          <div className={`${adminCard()} p-6`}>
            <h3 className="text-[15px] font-bold text-[#0F172A] mb-4">AI Pipeline</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Completed", value: ai.completed ?? 0, color: "#10B981" },
                { label: "Failed", value: ai.failed ?? 0, color: "#EF4444" },
                { label: "Pending", value: ai.pending ?? 0, color: "#F59E0B" },
                { label: "Processing", value: ai.processing ?? 0, color: "#3B82F6" },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl bg-gray-50 px-4 py-3 text-center">
                  <p className="text-[20px] font-bold" style={{ color }}>{value}</p>
                  <p className="text-[10px] text-gray-400 font-semibold uppercase">{label}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#8895A6]">Pages are auto-tagged after upload. Failed jobs appear in the AI Queue.</p>
          </div>

          <div className={`${adminCard()} p-6`}>
            <h3 className="text-[15px] font-bold text-[#0F172A] mb-6">Pages ({sb.pages?.length ?? 0})</h3>
            {!sb.pages?.length ? (
              <div className="text-center py-12 text-gray-300">
                <Eye size={32} className="mx-auto mb-2" />
                <p className="text-sm">No pages uploaded yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {sb.pages.map((page) => (
                  <div key={page.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100 relative group">
                    {page.image_url ? (
                      <img src={page.thumbnail || page.image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300"><Eye size={20} /></div>
                    )}
                    <div className="absolute bottom-1.5 left-1.5">
                      <span className="bg-black/50 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{page.order_index + 1}</span>
                    </div>
                    <div className="absolute top-1.5 right-1.5">
                      <span className={`text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                        page.ai_status === "completed" ? "bg-emerald-500"
                          : page.ai_status === "failed" ? "bg-red-500"
                            : "bg-amber-500"
                      }`}>{page.ai_status}</span>
                    </div>
                    {page.ai_failure_reason && (
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
                        <p className="text-[9px] text-white leading-tight">{page.ai_failure_reason}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const adminCard = () => "bg-white rounded-2xl border border-gray-100 shadow-sm";

const ActionBtn = ({ icon: Icon, label, color, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold border transition-all disabled:opacity-50"
    style={{ borderColor: `${color}30`, color, background: `${color}10` }}
  >
    <Icon size={14} /> {label}
  </button>
);

export default AdminSketchbookDetail;
