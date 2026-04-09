import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  X, Heart, MessageCircle, Lock, DollarSign, Send, Trash2, Tag,
  Share2, Copy, Check, Twitter, ChevronLeft, ChevronRight, Bookmark,
  CornerDownRight, Flag,
} from "lucide-react";

import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import RealBook from "../../components/Shared/RealBook";

const FORMAT_RATIO = { A4: 3 / 4, A5: 3 / 4, A3: 3 / 4, square: 1, landscape: 4 / 3 };

const fmt = (url) => {
  if (!url) return url;
  if (url.startsWith('http://localhost')) {
    return url
      .replace('http://localhost:8000', 'http://127.0.0.1:8000')
      .replace('http://localhost:80', 'http://127.0.0.1:8000')
      .replace('http://localhost/', 'http://127.0.0.1:8000/')
      .replace('http://localhost', 'http://127.0.0.1:8000');
  }
  if (url.startsWith('http')) return url;
  // Avoid double-prefixing /storage/
  if (url.startsWith('/storage/')) return `http://127.0.0.1:8000${url}`;
  return `http://127.0.0.1:8000/storage/${url}`;
};

// ── Share Modal ───────────────────────────────────────────────────────────────
const ShareModal = ({ url, title, onClose }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const socials = [
    {
      label: "Twitter / X",
      color: "#000",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.257 5.629L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/>
        </svg>
      ),
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out "${title}" on Sketchify`)}&url=${encodeURIComponent(url)}`,
    },
    {
      label: "WhatsApp",
      color: "#25D366",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.558 4.12 1.527 5.849L0 24l6.318-1.657A11.948 11.948 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.01-1.371l-.36-.214-3.726.977.995-3.636-.234-.374A9.818 9.818 0 012.182 12C2.182 6.574 6.574 2.182 12 2.182S21.818 6.574 21.818 12 17.426 21.818 12 21.818z"/>
        </svg>
      ),
      href: `https://wa.me/?text=${encodeURIComponent(`Check out "${title}" on Sketchify: ${url}`)}`,
    },
    {
      label: "Facebook",
      color: "#1877F2",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
        </svg>
      ),
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="bg-[#141418] rounded-2xl w-full max-w-sm border border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Share2 size={15} className="text-white/60" />
            <p className="text-white font-bold text-[14px]">Share Flipbook</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={13} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* URL copy */}
          <div>
            <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-2">Link</p>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
              <p className="flex-1 text-[12px] text-white/50 truncate font-mono">{url}</p>
              <button
                onClick={copy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all flex-shrink-0"
                style={{ backgroundColor: copied ? "#22C55E" : "rgba(255,255,255,0.12)", color: copied ? "#fff" : "rgba(255,255,255,0.7)" }}
              >
                {copied ? <Check size={11} /> : <Copy size={11} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* Social buttons */}
          <div>
            <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-2">Share On</p>
            <div className="flex flex-col gap-2">
              {socials.map(({ label, color, icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/8 text-[13px] font-semibold text-white/70 hover:text-white hover:border-white/20 transition-all"
                  style={{ '--social-color': color }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${color}15`; e.currentTarget.style.borderColor = `${color}40`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ''; e.currentTarget.style.borderColor = ''; }}
                >
                  <span style={{ color }}>{icon}</span>
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Comment Panel ─────────────────────────────────────────────────────────────
const CommentPanel = ({ username, id, artist, brand, allowComments, authUser }) => {
  const [comments, setComments]     = useState([]);
  const [body, setBody]             = useState("");
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reported, setReported]     = useState(new Set());
  const [liking, setLiking]         = useState(new Set());
  const inputRef                    = useRef(null);

  useEffect(() => {
    axiosInstance.get(`/profile/${username}/sketchbooks/${id}/comments`)
      .then((r) => setComments(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username, id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${id}/comments`, { body });
      setComments((p) => [r.data, ...p]);
      setBody("");
    } catch { toast.error("Failed to post comment"); }
    finally { setSubmitting(false); }
  };

  const remove = async (cid) => {
    try {
      await axiosInstance.delete(`/profile/${username}/sketchbooks/${id}/comments/${cid}`);
      setComments((p) => p.filter((c) => c.id !== cid));
      toast.success("Comment deleted");
    } catch { toast.error("Failed to delete"); }
  };

  const reply = (displayName) => {
    const tag = `@${displayName} `;
    setBody(tag);
    inputRef.current?.focus();
    setTimeout(() => {
      if (inputRef.current) inputRef.current.setSelectionRange(tag.length, tag.length);
    }, 0);
  };

  const likeComment = async (cid) => {
    if (!authUser) return;
    if (liking.has(cid)) return;
    setLiking(prev => new Set([...prev, cid]));
    setComments(prev => prev.map(c => c.id !== cid ? c : {
      ...c,
      liked_by_me: !c.liked_by_me,
      likes: c.liked_by_me ? (c.likes ?? 1) - 1 : (c.likes ?? 0) + 1,
    }));
    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${id}/comments/${cid}/like`);
      setComments(prev => prev.map(c => c.id !== cid ? c : { ...c, likes: r.data.likes, liked_by_me: r.data.liked_by_me }));
    } catch {
      setComments(prev => prev.map(c => c.id !== cid ? c : {
        ...c,
        liked_by_me: !c.liked_by_me,
        likes: c.liked_by_me ? (c.likes ?? 0) + 1 : (c.likes ?? 1) - 1,
      }));
    } finally {
      setLiking(prev => { const s = new Set(prev); s.delete(cid); return s; });
    }
  };

  const report = (cid) => {
    if (reported.has(cid)) return;
    setReported(prev => new Set([...prev, cid]));
    toast.success("Comment reported — our team will review it", { duration: 3000 });
  };

  if (!allowComments) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
        <MessageCircle size={28} style={{ color: "#CBD5E1" }} />
        <p className="text-slate-400 text-[13px]">Comments are disabled for this sketchbook.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Comment list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-4 min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.08) transparent" }}>

        {/* Loading skeletons */}
        {loading && (
          <div className="flex flex-col gap-4 pt-2">
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-2.5 items-start">
                <div className="w-8 h-8 rounded-full flex-shrink-0"
                  style={{ background: "rgba(255,255,255,0.07)", animation: "pulse 1.5s ease-in-out infinite" }} />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-2.5 w-20 rounded-full" style={{ background: "rgba(255,255,255,0.07)", animation: "pulse 1.5s ease-in-out infinite" }} />
                  <div className="h-12 w-full rounded-2xl" style={{ background: "rgba(255,255,255,0.05)", animation: "pulse 1.5s ease-in-out infinite" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && comments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 gap-3 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: `${brand}12`, border: `1px solid ${brand}25` }}>
              <MessageCircle size={24} style={{ color: brand }} />
            </div>
            <div>
              <p className="text-slate-700 font-semibold text-[14px]" style={{ marginBottom: 4 }}>No comments yet</p>
              <p className="text-slate-400 text-[12px]">Be the first to share your thoughts</p>
            </div>
          </div>
        )}

        {/* Comment items */}
        {!loading && comments.map((c) => {
          const isOwner  = authUser?.username === c.user?.username;
          const isArtist = authUser?.username === artist?.username;
          const name     = c.user?.display_name || c.user?.username || "?";
          const isReported = reported.has(c.id);

          return (
            <div key={c.id} className="flex gap-2.5 items-start group">
              {/* Avatar */}
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-0.5"
                style={{ border: `2px solid ${brand}40`, minWidth: 32 }}>
                {c.user?.avatar_url
                  ? <img src={fmt(c.user.avatar_url)} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: brand }}>{name[0].toUpperCase()}</div>
                }
              </div>

              {/* Bubble + actions */}
              <div className="flex-1 min-w-0">
                <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5"
                  style={{
                    backgroundColor: isOwner ? `${brand}0D` : "#F8FAFC",
                    border: `1px solid ${isOwner ? `${brand}30` : "#E9EEF4"}`,
                  }}>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <p className="text-[11.5px] font-bold truncate" style={{ color: isOwner ? brand : "#334155" }}>
                      {name}{isOwner && <span style={{ fontSize: 9, fontWeight: 500, marginLeft: 5, color: brand, opacity: 0.7 }}>you</span>}
                    </p>
                    <p className="text-[10px] text-slate-400 flex-shrink-0">{c.created_at}</p>
                  </div>
                  <p className="text-[12.5px] text-slate-600 leading-relaxed break-words">{c.body}</p>
                </div>

                {/* Action row — always visible (no hover fade) */}
                <div className="flex items-center gap-3 mt-1.5 px-1">
                  <button
                    onClick={() => likeComment(c.id)}
                    disabled={!authUser || liking.has(c.id)}
                    className="flex items-center gap-1 transition-all disabled:opacity-40"
                    style={{ fontSize: 11, fontWeight: 600, color: c.liked_by_me ? "#E11D48" : "#94A3B8",
                      padding: "2px 6px", borderRadius: 20,
                      backgroundColor: c.liked_by_me ? "#FFF1F2" : "transparent",
                      border: c.liked_by_me ? "1px solid #FDA4AF" : "1px solid transparent" }}
                    title={authUser ? (c.liked_by_me ? "Unlike" : "Like") : "Sign in to like"}
                  >
                    <Heart size={11} fill={c.liked_by_me ? "#E11D48" : "none"} />
                    {(c.likes ?? 0) > 0 && <span>{c.likes}</span>}
                  </button>

                  {authUser && (
                    <button
                      onClick={() => reply(name)}
                      className="flex items-center gap-1 transition-all text-slate-400 hover:text-slate-700"
                      style={{ fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 20, border: "1px solid transparent" }}
                    >
                      <CornerDownRight size={11} />
                      Reply
                    </button>
                  )}

                  {authUser && !isOwner && !isArtist && (
                    <button
                      onClick={() => report(c.id)}
                      className="flex items-center gap-1 transition-all"
                      style={{ fontSize: 11, fontWeight: 600, color: isReported ? "#F59E0B" : "#CBD5E1",
                        padding: "2px 6px", borderRadius: 20, border: "1px solid transparent" }}
                      title={isReported ? "Already reported" : "Report this comment"}
                    >
                      <Flag size={10} />
                      {isReported ? "Reported" : "Report"}
                    </button>
                  )}

                  {(isOwner || isArtist) && (
                    <button
                      onClick={() => remove(c.id)}
                      className="flex items-center gap-1 transition-all ml-auto text-slate-300 hover:text-red-400"
                      style={{ fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 20, border: "1px solid transparent" }}
                    >
                      <Trash2 size={10} />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input bar */}
      <div className="flex-shrink-0 px-3 py-3 bg-white border-t border-slate-100">
        {authUser ? (
          <form onSubmit={submit}>
            <div className="flex gap-2.5 items-end">
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mb-0.5 border-2"
                style={{ borderColor: `${brand}40` }}>
                {authUser.avatar_url
                  ? <img src={fmt(authUser.avatar_url)} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: brand }}>{(authUser.display_name || authUser.username || "?")[0].toUpperCase()}</div>
                }
              </div>
              <div className="flex-1 rounded-2xl overflow-hidden transition-all"
                style={{
                  border: body ? `1px solid ${brand}60` : "1px solid #E2E8F0",
                  backgroundColor: body ? `${brand}05` : "#F8FAFC",
                  boxShadow: body ? `0 0 0 3px ${brand}15` : "none",
                }}>
                <textarea
                  ref={inputRef}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
                  placeholder="Write a comment… (Enter to send)"
                  maxLength={500}
                  rows={body.includes("\n") || body.length > 60 ? 3 : 1}
                  className="w-full bg-transparent text-slate-800 placeholder-slate-400 outline-none resize-none px-3 py-2.5"
                  style={{ fontSize: 12.5, lineHeight: 1.6, fontFamily: "inherit", caretColor: brand }}
                />
                {body.trim() && (
                  <div className="flex items-center justify-between px-3 pb-2">
                    <span className="text-[10px] text-slate-300">{body.length}/500</span>
                    <button type="submit" disabled={submitting}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold text-white transition-all disabled:opacity-50"
                      style={{ backgroundColor: brand, boxShadow: `0 4px 10px ${brand}40` }}>
                      <Send size={10} />
                      {submitting ? "…" : "Post"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-center py-3 gap-2 rounded-xl bg-slate-50 border border-slate-100">
            <MessageCircle size={13} className="text-slate-300" />
            <p className="text-[12px] text-slate-500">
              <span className="font-semibold cursor-pointer" style={{ color: brand }}>Sign in</span> to leave a comment
            </p>
          </div>
        )}
      </div>
    </div>
  );
};


// ── Main Viewer ───────────────────────────────────────────────────────────────
const SketchbookViewer = ({ backToPrefix = "" }) => {
  const { username, id } = useParams();
  const navigate  = useNavigate();
  const authUser  = useSelector((s) => s.auth?.user);
  const bookRef   = useRef(null);

  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [spread, setSpread]       = useState(0);
  const [panelTab, setPanelTab]   = useState("comments");
  const [panelOpen, setPanelOpen] = useState(true);
  const [isLiked, setIsLiked]     = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [liking, setLiking]       = useState(false);
  const [isSaved, setIsSaved]     = useState(false);
  const [saving, setSaving]       = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [dims, setDims]           = useState({ width: 0, height: 0 });

  useEffect(() => {
    axiosInstance.get(`/profile/${username}/sketchbooks/${id}`)
      .then((r) => {
        setData(r.data);
        setLikesCount(r.data.sketchbook?.likes_count ?? 0);
        setIsLiked(r.data.is_liked ?? false);
        setIsSaved(r.data.is_saved ?? r.data.is_liked ?? false);
      })
      .catch(() => { toast.error("Not found."); navigate(-1); })
      .finally(() => setLoading(false));
  }, [username, id]);

  const pages = data?.pages ?? [];
  const spreads = [];
  for (let i = 0; i < pages.length; i += 2) spreads.push([pages[i] ?? null, pages[i + 1] ?? null]);
  const totalSpreads   = spreads.length;
  const canGoForward   = spread < totalSpreads - 1 && !data?.is_paywalled;
  const canGoBackward  = spread > 0;

  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight" && canGoForward)  bookRef.current?.flipForward();
      if (e.key === "ArrowLeft"  && canGoBackward) bookRef.current?.flipBackward();
      if (e.key === "Escape")                      navigate(-1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [canGoForward, canGoBackward, navigate]);

  const handleLike = async () => {
    if (!authUser) { navigate("/auth"); return; }
    setLiking(true);
    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${id}/like`);
      setIsLiked(r.data.is_liked);
      setLikesCount(r.data.likes_count);
    } catch { toast.error("Failed to like"); }
    finally { setLiking(false); }
  };

  const handleSave = async () => {
    if (!authUser) { navigate("/auth"); return; }
    setSaving(true);
    try {
      const r = await axiosInstance.post(`/sketchbooks/${id}/like`);
      const saved = r.data.liked;
      setIsSaved(saved);
      toast.success(saved ? "Saved to your library! 📚" : "Removed from library");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const currentFormatAspect = data ? (FORMAT_RATIO[data.sketchbook.paper_format?.toLowerCase()] ?? (3/4)) : (3/4);
  
  useEffect(() => {
    const calc = () => {
      const maxW = Math.min(window.innerWidth - 120, 1200);
      const maxH = window.innerHeight - 150;
      const pw = Math.min(maxW / 2, maxH * currentFormatAspect);
      setDims({ width: pw * 2, height: pw / currentFormatAspect });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [currentFormatAspect]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F9FA] flex flex-col items-center justify-center gap-6">
        {/* Book skeleton */}
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          {/* Left page */}
          <div className="skeleton-shimmer" style={{ width: 130, height: 180, borderRadius: "8px 0 0 8px", boxShadow: "-2px 0 8px rgba(0,0,0,0.08)" }} />
          {/* Spine */}
          <div style={{ width: 12, height: 180, backgroundColor: "#C8BEB4", boxShadow: "inset 0 0 8px rgba(0,0,0,0.2)" }} />
          {/* Right page */}
          <div className="skeleton-shimmer" style={{ width: 130, height: 180, borderRadius: "0 8px 8px 0", animationDelay: "0.15s", boxShadow: "2px 0 8px rgba(0,0,0,0.08)" }} />
        </div>
        {/* Shadow under book */}
        <div style={{ width: 200, height: 10, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.18) 0%, transparent 70%)", filter: "blur(6px)", marginTop: "-8px" }} />
        <p style={{ color: "#94A3B8", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em" }}>Opening sketchbook…</p>
      </div>
    );
  }
  if (!data) return null;

  const { sketchbook, artist, is_paywalled } = data;
  const brand = artist.brand_color || "#6366F1";
  const [leftPage, rightPage] = spreads[spread] ?? [null, null];
  const [prevLeft, prevRight] = spread > 0               ? (spreads[spread - 1] ?? [null, null]) : [null, null];
  const [nextLeft, nextRight] = spread < totalSpreads - 1 ? (spreads[spread + 1] ?? [null, null]) : [null, null];
  const spreadIsPaywalled = is_paywalled && spread === totalSpreads - 1;
  const shareUrl = `${window.location.origin}/profile/${username}/sketchbook/${id}/read`;
  const formatAspect = currentFormatAspect;

  return (
    <div className="fixed inset-0 z-50 flex" style={{
      fontFamily: "Poppins, sans-serif",
      background: "#F8F9FB",
    }}>
      {/* Book area */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Top bar — clean white */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 pointer-events-none"
          style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid #E9EEF5" }}>
          <div className="flex items-center gap-3 pointer-events-auto">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 bg-white">
              {artist.avatar_url
                ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
              }
            </div>
            <div>
              <p className="text-slate-900 font-bold text-[13px] leading-tight">{sketchbook.title}</p>
              <p className="text-slate-400 text-[11px]">by {artist.display_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border shadow-sm"
              style={isSaved
                ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                : { backgroundColor: "#fff", color: "#64748B", borderColor: "#E2E8F0" }}
              title={isSaved ? "Remove from library" : "Save to library"}
            >
              <Bookmark size={13} fill={isSaved ? "#fff" : "none"} />
              <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
            </button>
            <button
              onClick={() => setPanelOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border shadow-sm"
              style={panelOpen
                ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                : { backgroundColor: "#fff", color: "#64748B", borderColor: "#E2E8F0" }}
            >
              <MessageCircle size={13} />
              <span className="hidden sm:inline">{panelOpen ? "Hide" : "Comments"}</span>
            </button>
            <button
              onClick={() => setShareOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-800 hover:border-slate-300"
              title="Share flipbook"
            >
              <Share2 size={15} />
            </button>
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-800 hover:border-slate-300"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Book canvas ── */}
        <div
          className="flex-1 flex items-center justify-center relative"
          style={{ padding: "80px 40px 80px", maxWidth: "100%", overflow: "hidden" }}
        >
          {/* Subtle indigo glow behind book */}
          <div style={{ position: "absolute", top: "40%", left: "50%", transform: "translateX(-50%)",
            width: "55%", height: "35%", pointerEvents: "none",
            background: `radial-gradient(ellipse, ${brand}12 0%, transparent 70%)`,
            filter: "blur(40px)" }} />

          {/* Left nav arrow */}
          <button
            className="viewer-nav-arrow absolute left-4 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 bg-white border border-slate-200 shadow-md text-slate-600"
            style={{ opacity: canGoBackward ? 1 : 0, pointerEvents: canGoBackward ? "auto" : "none", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.06)"; e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "#E2E8F0"; e.currentTarget.style.color = "#475569"; }}
            onClick={() => canGoBackward && bookRef.current?.flipBackward()}
            aria-label="Previous pages"
          >
            <ChevronLeft size={18} />
          </button>

          <div style={{ width: dims.width, height: dims.height, transition: "width 0.2s, height 0.2s", position: "relative" }}>
            <RealBook
              ref={bookRef}
              leftPage={leftPage} rightPage={rightPage}
              prevLeft={prevLeft} prevRight={prevRight}
              nextLeft={nextLeft} nextRight={nextRight}
              brand={brand}
              canGoForward={canGoForward} canGoBackward={canGoBackward}
              onForward={() => setSpread((s) => s + 1)}
              onBackward={() => setSpread((s) => s - 1)}
              isPaywalled={spreadIsPaywalled}
              price={sketchbook.price}
              onUnlock={() => toast.success("Mock Purchase Successful!")}
            />
          </div>

          {/* Right nav arrow */}
          <button
            className="viewer-nav-arrow absolute right-4 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 bg-white border border-slate-200 shadow-md text-slate-600"
            style={{ opacity: canGoForward ? 1 : 0, pointerEvents: canGoForward ? "auto" : "none", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.06)"; e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "#E2E8F0"; e.currentTarget.style.color = "#475569"; }}
            onClick={() => canGoForward && bookRef.current?.flipForward()}
            aria-label="Next pages"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Spread indicator */}
        <div className="absolute bottom-5 left-0 right-0 flex flex-col items-center gap-2 z-20 pointer-events-none">
          <div className="flex items-center gap-1.5">
            {spreads.map((_, i) => (
              <div key={i} className="rounded-full transition-all duration-300"
                style={{
                  width: i === spread ? 18 : 5, height: 5,
                  backgroundColor: i === spread ? brand : "#CBD5E1",
                  boxShadow: i === spread ? `0 0 6px ${brand}60` : "none",
                }}
              />
            ))}
          </div>
          <div style={{
            background: "rgba(255,255,255,0.9)", backdropFilter: "blur(6px)",
            color: "#64748B", fontSize: 11, fontWeight: 600,
            padding: "4px 12px", borderRadius: 20, letterSpacing: "0.04em",
            border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
          }}>
            Pages {spread * 2 + 1}–{Math.min(spread * 2 + 2, pages.length)} of {pages.length}
          </div>
        </div>
      </div>

      {/* Side panel */}
      {panelOpen && (
        <div className="flex flex-col flex-shrink-0 border-l border-slate-200 bg-white shadow-xl"
          style={{ width: "min(100vw, 320px)" }}>
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-0.5">
              {["comments", "info"].map((tab) => (
                <button key={tab} onClick={() => setPanelTab(tab)}
                  className="px-3 py-1.5 rounded-md text-[12px] font-semibold capitalize transition-all"
                  style={panelTab === tab
                    ? { backgroundColor: brand, color: "#fff", boxShadow: "0 2px 5px rgba(99,102,241,0.25)" }
                    : { color: "#64748B" }}>
                  {tab}
                </button>
              ))}
            </div>
            <button onClick={handleLike} disabled={liking}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all"
              style={{ backgroundColor: isLiked ? "#FFF1F2" : "#F8FAFC", borderColor: isLiked ? "#FDA4AF" : "#E2E8F0", color: isLiked ? "#E11D48" : "#94A3B8" }}>
              <Heart size={13} fill={isLiked ? "#E11D48" : "none"} />
              <span className="text-[12px] font-bold">{likesCount}</span>
            </button>
          </div>

          {panelTab === "comments"
            ? <CommentPanel
                username={username} id={id} artist={artist} brand={brand}
                allowComments={sketchbook.allow_comments !== false}
                authUser={authUser}
              />
            : (
              <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5 min-h-0"
                style={{ scrollbarWidth: "thin" }}>

                {/* Title + meta */}
                <div>
                  <p className="text-slate-900 font-bold text-[18px] leading-snug">{sketchbook.title}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {sketchbook.category && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: `${brand}12`, color: brand }}>
                        {sketchbook.category}
                      </span>
                    )}
                    {sketchbook.paper_format && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">
                        {sketchbook.paper_format}
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Stats */}
                <div className="flex items-center gap-6">
                  {[
                    { label: "Pages", value: sketchbook.page_count },
                    { label: "Likes", value: likesCount },
                    { label: "Views", value: sketchbook.views_count ?? 0 },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-slate-900 font-bold text-[17px]">{value}</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>

                {/* Description */}
                {sketchbook.description && (
                  <>
                    <div className="border-t border-slate-100" />
                    <p className="text-slate-600 text-[13px] leading-relaxed">{sketchbook.description}</p>
                  </>
                )}

                {/* Tags */}
                {sketchbook.technique_tags?.length > 0 && (
                  <>
                    <div className="border-t border-slate-100" />
                    <div className="flex flex-wrap gap-1.5">
                      {sketchbook.technique_tags.map((t) => (
                        <span key={t} className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                          {t}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <div className="border-t border-slate-100" />

                {/* Artist row */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-slate-200">
                    {artist.avatar_url
                      ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-white text-[12px] font-bold" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 font-semibold text-[13px] truncate">{artist.display_name}</p>
                    <p className="text-slate-400 text-[11px]">@{artist.username}</p>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Share */}
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-2 text-[13px] font-semibold transition-colors"
                  style={{ color: brand }}
                  onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
                  onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                >
                  <Share2 size={14} />
                  Share this flipbook
                </button>

              </div>
            )
          }
        </div>
      )}

      {/* Share Modal */}
      {shareOpen && (
        <ShareModal url={shareUrl} title={sketchbook.title} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
};

export default SketchbookViewer;
