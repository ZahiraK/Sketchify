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
  const [liking, setLiking]         = useState(new Set()); // cids being toggled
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
    // place cursor after the tag
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.setSelectionRange(tag.length, tag.length);
      }
    }, 0);
  };

  const likeComment = async (cid) => {
    if (!authUser) return;
    if (liking.has(cid)) return;
    setLiking(prev => new Set([...prev, cid]));
    // Optimistic update
    setComments(prev => prev.map(c => c.id !== cid ? c : {
      ...c,
      liked_by_me: !c.liked_by_me,
      likes: c.liked_by_me ? (c.likes ?? 1) - 1 : (c.likes ?? 0) + 1,
    }));
    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${id}/comments/${cid}/like`);
      setComments(prev => prev.map(c => c.id !== cid ? c : { ...c, likes: r.data.likes, liked_by_me: r.data.liked_by_me }));
    } catch {
      // Revert on error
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
    toast.success("Comment reported — our team will review it 🚩", { duration: 3000 });
    // TODO: axiosInstance.post(`/comments/${cid}/report`)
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
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3 min-h-0" style={{ scrollbarWidth: "thin" }}>
        {loading && (
          <div className="flex flex-col gap-3 pt-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-2.5 items-start">
                <div className="w-8 h-8 rounded-full skeleton-shimmer flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-20 rounded-full skeleton-shimmer" />
                  <div className="h-10 w-full rounded-2xl skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && comments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-1"
              style={{ backgroundColor: `${brand}12` }}>
              <MessageCircle size={22} style={{ color: brand }} />
            </div>
            <p className="text-slate-700 text-[13px] font-semibold">No comments yet</p>
            <p className="text-slate-400 text-[12px]">Be the first to share your thoughts</p>
          </div>
        )}

        {!loading && comments.map((c) => {
          const isOwner = authUser?.username === c.user?.username;
          const isArtist = authUser?.username === artist?.username;
          const name = c.user?.display_name || c.user?.username || "?";
          const isReported = reported.has(c.id);

          return (
            <div key={c.id} className="flex gap-2 items-start group">
              {/* Avatar */}
              <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 mt-0.5 shadow-sm"
                style={{ border: `2px solid ${brand}22`, minWidth: 28 }}>
                {c.user?.avatar_url
                  ? <img src={fmt(c.user.avatar_url)} alt="" className="w-full h-full object-cover" />
                  : (
                    <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: brand }}>
                      {name[0].toUpperCase()}
                    </div>
                  )
                }
              </div>

              {/* Bubble + actions */}
              <div className="flex-1 min-w-0">
                {/* Bubble */}
                <div className="rounded-2xl rounded-tl-md px-3 py-2"
                  style={{
                    backgroundColor: isOwner ? `${brand}10` : "#F8FAFC",
                    border: `1px solid ${isOwner ? `${brand}25` : "#E9EEF4"}`,
                  }}>
                  <div className="flex items-baseline justify-between gap-2 mb-0.5">
                    <p className="text-[11px] font-bold truncate" style={{ color: isOwner ? brand : "#334155" }}>
                      {name}
                    </p>
                    <p className="text-[10px] text-slate-400 flex-shrink-0">{c.created_at}</p>
                  </div>
                  <p className="text-[12.5px] text-slate-600 leading-relaxed break-words">
                    {c.body}
                  </p>
                </div>

                {/* Action row */}
                <div className="flex items-center gap-3 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  {/* Like */}
                  <button
                    onClick={() => likeComment(c.id)}
                    disabled={!authUser || liking.has(c.id)}
                    className="flex items-center gap-1 text-[10.5px] font-semibold transition-colors disabled:opacity-40"
                    style={{ color: c.liked_by_me ? "#EF4444" : "#94A3B8" }}
                    title={authUser ? (c.liked_by_me ? "Unlike" : "Like") : "Sign in to like"}
                  >
                    <Heart size={11} fill={c.liked_by_me ? "#EF4444" : "none"} />
                    {(c.likes ?? 0) > 0 && <span>{c.likes}</span>}
                  </button>

                  {/* Reply */}
                  {authUser && (
                    <button
                      onClick={() => reply(name)}
                      className="flex items-center gap-1 text-[10.5px] font-semibold text-slate-400 hover:text-slate-700 transition-colors"
                    >
                      <CornerDownRight size={11} />
                      Reply
                    </button>
                  )}

                  {/* Report — available to anyone who isn't the author */}
                  {authUser && !isOwner && !isArtist && (
                    <button
                      onClick={() => report(c.id)}
                      className="flex items-center gap-1 text-[10.5px] font-semibold transition-colors"
                      style={{ color: isReported ? "#F59E0B" : "#94A3B8" }}
                      title={isReported ? "Already reported" : "Report this comment"}
                    >
                      <Flag size={10} />
                      {isReported ? "Reported" : "Report"}
                    </button>
                  )}

                  {/* Delete */}
                  {(isOwner || isArtist) && (
                    <button
                      onClick={() => remove(c.id)}
                      className="flex items-center gap-1 text-[10.5px] font-semibold text-slate-300 hover:text-red-400 transition-colors ml-auto"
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
      <div className="border-t border-slate-100 px-3 py-2.5 flex-shrink-0 bg-white">
        {authUser ? (
          <form onSubmit={submit}>
            <div className="flex gap-2 items-end">
              {/* avatar */}
              <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 shadow-sm mb-0.5"
                style={{ border: `2px solid ${brand}30` }}>
                {authUser.avatar_url
                  ? <img src={fmt(authUser.avatar_url)} alt="" className="w-full h-full object-cover" />
                  : (
                    <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: brand }}>
                      {(authUser.display_name || authUser.username || "?")[0].toUpperCase()}
                    </div>
                  )
                }
              </div>
              {/* input */}
              <div className="flex-1 rounded-2xl border transition-all overflow-hidden"
                style={{
                  borderColor: body ? `${brand}60` : "#E2E8F0",
                  backgroundColor: body ? `${brand}05` : "#F8FAFC",
                  boxShadow: body ? `0 0 0 3px ${brand}12` : "none",
                }}>
                <textarea
                  ref={inputRef}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
                  placeholder="Write a comment… (Enter to send)"
                  maxLength={500}
                  rows={body.includes("\n") || body.length > 60 ? 3 : 1}
                  className="w-full bg-transparent text-[12.5px] text-slate-800 placeholder-slate-400 outline-none resize-none px-3 py-2"
                  style={{ lineHeight: "1.5", fontFamily: "inherit" }}
                />
                {body.trim() && (
                  <div className="flex items-center justify-between px-3 pb-2">
                    <span className="text-[10px] text-slate-300">{body.length}/500</span>
                    <button type="submit" disabled={submitting}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white transition-all disabled:opacity-50"
                      style={{ backgroundColor: brand }}>
                      <Send size={10} />
                      {submitting ? "…" : "Post"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </form>
        ) : (
          <div className="py-2 text-center">
            <p className="text-[12px] text-slate-500">
              <span className="font-semibold text-slate-700 underline cursor-pointer">Sign in</span> to leave a comment
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Page image helper ─────────────────────────────────────────────────────────
const PageImg = ({ page, style }) => {
  // Empty pages (like the back cover) use warm cream paper, never black
  if (!page) return (
    <div style={{ backgroundColor: "#F5F0E8", width: "100%", height: "100%",
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.04'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E\")",
      backgroundSize: "250px", ...style }} />
  );
  const src = fmt(page.display || page.thumbnail || page.image_url_original);
  return src
    ? <img src={src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", userSelect: "none", WebkitUserSelect: "none", ...style }} />
    : <div style={{ background: "#F5F0E8", width: "100%", height: "100%", ...style }} />;
};

// ── The Real Book Spread ───────────────────────────────────────────────────────
const RealBook = ({
  leftPage, rightPage,
  prevLeft, prevRight,
  nextLeft, nextRight,
  brand, canGoForward, canGoBackward,
  onForward, onBackward,
  isPaywalled, price, onUnlock,
}) => {
  const bookRef = useRef(null);
  const flipRef = useRef(null);
  const rafRef  = useRef(null);
  const touchRef = useRef(null); // for swipe tracking

  const [drag, setDrag]           = useState(null);
  const [hoverSide, setHoverSide] = useState(null);
  const [curl, setCurl]           = useState(0);

  const getAngle = useCallback((clientX) => {
    if (!bookRef.current) return 0;
    const rect   = bookRef.current.getBoundingClientRect();
    const spineX = rect.left + rect.width * 0.5;
    if (drag?.side === "right") {
      const rightEdge = rect.right;
      const travel    = rightEdge - spineX;
      const progress  = (rightEdge - clientX) / travel;
      return Math.max(-180, Math.min(0, progress * -180));
    } else {
      const leftEdge = rect.left;
      const travel   = spineX - leftEdge;
      const progress = (clientX - leftEdge) / travel;
      return Math.max(0, Math.min(180, progress * 180));
    }
  }, [drag?.side]);

  const snapTo = useCallback((fromAngle, toAngle, cb) => {
    const start = performance.now();
    const dur   = 320;
    const step  = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const current = fromAngle + (toAngle - fromAngle) * eased;
      setDrag((d) => d ? { ...d, angle: current } : null);
      if (t < 1) { rafRef.current = requestAnimationFrame(step); }
      else { cb && cb(); }
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (!drag || drag.snapping) return;
    const onMove = (e) => {
      const angle = getAngle(e.clientX);
      setDrag((d) => d ? { ...d, angle } : null);
    };
    const onUp = (e) => {
      const angle   = getAngle(e.clientX);
      const thresh  = drag.side === "right" ? -90 : 90;
      const complete = drag.side === "right" ? angle <= thresh : angle >= thresh;
      const target   = complete ? (drag.side === "right" ? -180 : 180) : 0;
      setDrag((d) => d ? { ...d, snapping: true } : null);
      cancelAnimationFrame(rafRef.current);
      snapTo(angle, target, () => {
        if (complete) { drag.side === "right" ? onForward() : onBackward(); }
        setDrag(null);
      });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [drag, getAngle, snapTo, onForward, onBackward]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const startDrag = (e, side) => {
    if (side === "right" && !canGoForward)  return;
    if (side === "left"  && !canGoBackward) return;
    e.preventDefault();
    setDrag({ side, angle: 0, snapping: false });
  };

  // ── Touch swipe support ───────────────────────────────────────────────────
  const onTouchStart = (e) => {
    touchRef.current = { x: e.touches[0].clientX, time: Date.now() };
  };

  const onTouchEnd = (e) => {
    if (!touchRef.current) return;
    const dx   = e.changedTouches[0].clientX - touchRef.current.x;
    const dt   = Date.now() - touchRef.current.time;
    const fast = dt < 350;
    touchRef.current = null;
    // Swipe left → go forward; swipe right → go backward
    if (dx < -40 && fast && canGoForward)  onForward();
    if (dx >  40 && fast && canGoBackward) onBackward();
  };

  const onMouseMove = (e) => {
    if (!bookRef.current || drag) return;
    const rect = bookRef.current.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width;
    const side = xRel < 0.5 ? "left" : "right";
    setHoverSide(side);
    const closestCornerProgress = Math.max(0, Math.min(1, 1 - Math.abs(xRel - (side === "right" ? 1 : 0)) * 3.5));
    setCurl(closestCornerProgress);
  };

  const angle          = drag?.angle ?? 0;
  const isDraggingRight = drag?.side === "right";
  const isDraggingLeft  = drag?.side === "left";
  const isDragging      = !!drag;
  const absAngle       = Math.abs(angle);
  const shadowPeak     = 1 - Math.abs(absAngle - 90) / 90;
  const flipShadow     = `${shadowPeak * -14}px 0 ${shadowPeak * 40}px rgba(0,0,0,${shadowPeak * 0.65})`;

  const SPINE = {
    width: "30px", flexShrink: 0,
    background: "linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(20,20,20,0.6) 20%, rgba(60,60,60,0.2) 50%, rgba(20,20,20,0.6) 80%, rgba(0,0,0,0.9) 100%)",
    zIndex: 5, position: "relative",
    boxShadow: "inset 0 0 10px rgba(0,0,0,0.8)",
  };

  const backFacePage  = isDraggingRight ? nextLeft : prevRight;
  const frontFacePage = isDraggingRight ? rightPage : leftPage;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", perspective: "2400px" }}
      onMouseMove={onMouseMove}
      onMouseLeave={() => { setHoverSide(null); setCurl(0); }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}>
      {/* Ambient table shadow — deeper and warmer */}
      <div style={{ position: "absolute", bottom: "-50px", left: "5%", right: "5%", height: "60px",
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, transparent 70%)",
        filter: "blur(22px)", pointerEvents: "none", zIndex: 0 }} />
      {/* Secondary soft bounce light */}
      <div style={{ position: "absolute", bottom: "-20px", left: "15%", right: "15%", height: "30px",
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.35) 0%, transparent 80%)",
        filter: "blur(10px)", pointerEvents: "none", zIndex: 0 }} />

      {/* Book frame (Hardcover) */}
      <div ref={bookRef}
        style={{ position: "relative", display: "flex", width: "100%", height: "100%", borderRadius: "8px",
          backgroundColor: brand,
          padding: "7px 10px",
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.18'/%3E%3C/svg%3E\")",
          boxShadow: [
            "0 50px 100px rgba(0,0,0,0.85)",
            "0 20px 40px rgba(0,0,0,0.65)",
            "0 8px 16px rgba(0,0,0,0.5)",
            "inset 0 0 40px rgba(0,0,0,0.55)",
            "inset 0 3px 3px rgba(255,255,255,0.25)",
            "inset 0 -2px 2px rgba(0,0,0,0.4)",
          ].join(", "),
          transformStyle: "preserve-3d",
          cursor: isDragging ? "grabbing" : hoverSide === "right" && canGoForward ? "grab" : hoverSide === "left" && canGoBackward ? "grab" : "default",
          userSelect: "none" }}
        onMouseDown={(e) => {
          if (!bookRef.current) return;
          const rect = bookRef.current.getBoundingClientRect();
          const xRel = (e.clientX - rect.left) / rect.width;
          startDrag(e, xRel < 0.5 ? "left" : "right");
        }}>

        {/* Left page stack — cream paper */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "4px 0 0 4px",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset -18px 0 40px rgba(0,0,0,0.45), -1px 1px 0 #ddd6cc, -2px 2px 0 #d0c8be, -3px 3px 0 #c4bcb2, -4px 4px 0 #b8b0a6" }}>
          {isDraggingLeft && (
            <div style={{ position: "absolute", inset: 0 }}>
              <PageImg page={prevLeft} />
            </div>
          )}
          <PageImg page={isDragging && !isDraggingLeft ? leftPage : leftPage} />
          {/* Spine-side shadow gradient */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, transparent 80%, rgba(0,0,0,0.28) 100%)", pointerEvents: "none" }} />
          {/* Paper grain texture */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "180px", pointerEvents: "none" }} />
          {/* Page-turn corner curl hint */}
          {hoverSide === "left" && canGoBackward && !isDragging && (
            <div style={{ position: "absolute", bottom: 0, right: 0, width: `${curl * 52 + 10}px`, height: `${curl * 52 + 10}px`,
              background: `conic-gradient(from 225deg, transparent 75deg, rgba(195,182,162,${curl * 0.65}) 75deg)`,
              pointerEvents: "none", transition: "width 0.1s, height 0.1s" }} />
          )}
        </div>

        {/* Spine — realistic bound book binding */}
        <div style={{
          width: "34px", flexShrink: 0,
          background: `linear-gradient(to right,
            rgba(0,0,0,0.95) 0%,
            rgba(15,15,15,0.7) 18%,
            rgba(50,50,50,0.25) 48%,
            rgba(15,15,15,0.7) 82%,
            rgba(0,0,0,0.95) 100%)`,
          zIndex: 5, position: "relative",
          boxShadow: "inset 0 0 14px rgba(0,0,0,0.9)",
        }}>
          {/* Centre stitching highlight */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", transform: "translateX(-50%)", width: "2px",
            background: "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.12) 80%, transparent 100%)" }} />
          {/* Edge reflections */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, transparent 30%, rgba(255,255,255,0.07) 50%, transparent 70%)" }} />
        </div>

        {/* Right page stack — cream paper */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "0 4px 4px 0",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset 18px 0 40px rgba(0,0,0,0.45), 1px 1px 0 #ddd6cc, 2px 2px 0 #d0c8be, 3px 3px 0 #c4bcb2, 4px 4px 0 #b8b0a6" }}>
          {isDraggingRight && (
            <div style={{ position: "absolute", inset: 0 }}>
              <PageImg page={nextRight} />
            </div>
          )}
          <PageImg page={rightPage} />
          <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />

          {/* Paywall */}
          {isPaywalled && !isDragging && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(4px)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: "0 3px 3px 0" }}>
              <Lock size={28} style={{ color: "rgba(255,255,255,0.4)", marginBottom: 12 }} />
              <p style={{ color: "rgba(255,255,255,0.75)", fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Content Locked</p>
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginBottom: 20, textAlign: "center", maxWidth: 130, lineHeight: 1.5 }}>Purchase to unlock all pages</p>
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onUnlock(); }}
                style={{ background: brand, color: "#fff", border: "none", borderRadius: 12, padding: "10px 18px",
                  fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  boxShadow: `0 6px 20px ${brand}50` }}>
                <DollarSign size={14} /> MAD {price}
              </button>
            </div>
          )}

          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to left, transparent 85%, rgba(0,0,0,0.3) 100%)", pointerEvents: "none" }} />
          {hoverSide === "right" && canGoForward && !isDragging && !isPaywalled && (
            <div style={{ position: "absolute", bottom: 0, left: 0, width: `${curl * 48 + 10}px`, height: `${curl * 48 + 10}px`,
              background: `conic-gradient(from 315deg, transparent 75deg, rgba(200,190,170,${curl * 0.6}) 75deg)`,
              pointerEvents: "none", transition: "width 0.1s, height 0.1s" }} />
          )}
        </div>

        {/* Flipping page block */}
        {isDragging && (
          <div ref={flipRef}
            style={{
              // Explicitly align with the inner page boundaries instead of spanning the entire hardcover
              position: "absolute", top: "6px", bottom: "6px",
              [isDraggingRight ? "left" : "right"]: "calc(50% + 15px)",
              width: "calc(50% - 24px)",
              transformOrigin: isDraggingRight ? "left center" : "right center",
              transform: `perspective(2400px) rotateY(${angle}deg)`,
              transformStyle: "preserve-3d", zIndex: 20, willChange: "transform",
              boxShadow: isDraggingRight ? flipShadow : flipShadow.replace("-14px", "14px"),
            }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
              overflow: "hidden", borderRadius: isDraggingRight ? "0 3px 3px 0" : "3px 0 0 3px", backgroundColor: "#fefefe" }}>
              <PageImg page={frontFacePage} />
              <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />
              <div style={{ position: "absolute", inset: 0,
                background: isDraggingRight ? `linear-gradient(to left, rgba(255,255,255,${shadowPeak * 0.12}) 0%, transparent 30%)` : `linear-gradient(to right, rgba(255,255,255,${shadowPeak * 0.12}) 0%, transparent 30%)`,
                pointerEvents: "none" }} />
            </div>
            <div style={{ position: "absolute", inset: 0, transform: isDraggingRight ? "rotateY(180deg)" : "rotateY(-180deg)",
              backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", overflow: "hidden",
              borderRadius: isDraggingRight ? "3px 0 0 3px" : "0 3px 3px 0", backgroundColor: "#fefefe" }}>
              <PageImg page={backFacePage} />
              <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />
            </div>
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
              background: `radial-gradient(ellipse at ${isDraggingRight ? "0%" : "100%"} 50%, rgba(0,0,0,${shadowPeak * 0.45}) 0%, transparent 70%)` }} />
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
      if (e.key === "ArrowRight" && canGoForward)  setSpread((s) => s + 1);
      if (e.key === "ArrowLeft"  && canGoBackward) setSpread((s) => s - 1);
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

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-50" style={{ fontFamily: "Poppins, sans-serif" }}>
      {/* Book area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 pointer-events-none">
          <div className="flex items-center gap-3 pointer-events-auto">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 bg-white">
              {artist.avatar_url
                ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white shadow-inner" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
              }
            </div>
            <div>
              <p className="text-slate-900 font-bold text-[13px] leading-tight">{sketchbook.title}</p>
              <p className="text-slate-500 text-[11px]">by {artist.display_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
            {/* Save to Library */}
            <button
              onClick={handleSave}
              disabled={saving}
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border border-slate-200 shadow-sm"
              style={panelOpen ? { backgroundColor: brand, color: "#fff", borderColor: brand } : { backgroundColor: "#fff", color: "#64748B" }}
            >
              <MessageCircle size={13} />
              <span className="hidden sm:inline">{panelOpen ? "Hide" : "Comments"}</span>
            </button>
            {/* Share button */}
            <button
              onClick={() => setShareOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-800"
              title="Share flipbook"
            >
              <Share2 size={15} />
            </button>
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-800">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Book area (relative so nav arrows can be positioned) ────────── */}
        <div
          className="flex-1 flex items-center justify-center viewer-book-area relative"
          style={{ padding: "80px 40px 60px", maxWidth: "100%", overflow: "hidden" }}
        >
          {/* Left nav arrow */}
          <button
            className="viewer-nav-arrow absolute left-4 z-20 w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "rgba(255,255,255,0.92)",
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              backdropFilter: "blur(8px)",
              color: "#374151",
              opacity: canGoBackward ? undefined : 0,
              pointerEvents: canGoBackward ? "auto" : "none",
              cursor: "pointer",
            }}
            onClick={() => canGoBackward && setSpread((s) => s - 1)}
            aria-label="Previous pages"
          >
            <ChevronLeft size={20} />
          </button>

          <div style={{ width: "100%", maxWidth: "min(88vw, 920px)", aspectRatio: "2/1.3", position: "relative" }}>
            <RealBook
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
            className="viewer-nav-arrow absolute right-4 z-20 w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "rgba(255,255,255,0.92)",
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              backdropFilter: "blur(8px)",
              color: "#374151",
              opacity: canGoForward ? undefined : 0,
              pointerEvents: canGoForward ? "auto" : "none",
              cursor: "pointer",
            }}
            onClick={() => canGoForward && setSpread((s) => s + 1)}
            aria-label="Next pages"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Spread counter */}
        <div className="absolute bottom-5 left-0 right-0 flex justify-center z-20 pointer-events-none">
          <div className="page-counter-pill">
            Pages {spread * 2 + 1}–{Math.min(spread * 2 + 2, pages.length)} of {pages.length}
          </div>
        </div>
      </div>

      {/* Social panel */}
      {panelOpen && (
        <div className="flex flex-col flex-shrink-0 border-l border-slate-200 bg-white shadow-2xl"
          style={{ width: "min(100vw, 320px)" }}>
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-0.5">
              {["comments", "info"].map((tab) => (
                <button key={tab} onClick={() => setPanelTab(tab)}
                  className="px-3 py-1.5 rounded-md text-[12px] font-semibold capitalize transition-all"
                  style={panelTab === tab ? { backgroundColor: brand, color: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" } : { color: "#64748B" }}>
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
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Title</p>
                  <p className="text-slate-900 font-bold text-[18px] leading-tight">{sketchbook.title}</p>
                </div>
                {sketchbook.description && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">About</p>
                    <p className="text-slate-600 text-[13px] leading-relaxed">{sketchbook.description}</p>
                  </div>
                )}
                {sketchbook.technique_tags?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {sketchbook.technique_tags.map((t) => (
                        <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
                          <Tag size={9} />{t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {[["Pages", sketchbook.page_count], ["Likes", likesCount], ["Views", sketchbook.views_count ?? 0]].map(([l, v]) => (
                    <div key={l} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                      <p className="text-slate-800 font-bold text-[18px]">{v}</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 shadow-sm bg-white">
                    {artist.avatar_url
                      ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white shadow-inner" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
                    }
                  </div>
                  <div>
                    <p className="text-slate-400 text-[10px]">Artist</p>
                    <p className="text-slate-900 font-bold text-[13px]">{artist.display_name}</p>
                  </div>
                </div>
                {/* Share in info tab too */}
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-[13px] font-semibold hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm mt-2"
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
