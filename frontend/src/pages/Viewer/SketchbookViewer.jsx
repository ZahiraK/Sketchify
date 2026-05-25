import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  X, Heart, MessageCircle, Lock, DollarSign, Send, Trash2, Tag,
  Share2, Copy, Check, Twitter, ChevronLeft, ChevronRight, Bookmark,
  CornerDownRight, Flag, FileText, Eye
} from "lucide-react";

import axiosInstance from "../../api/axios";
import landingService from "../../api/landingService";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import RealBook from "../../components/Shared/RealBook";
import { pageIndexToSpread } from "../../utils/sketchbookNavigation";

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

// ── Mobile Single-Page Viewer ─────────────────────────────────────────────────
// On mobile, shows one page at a time in portrait orientation.
// Uses the same snap-flip animation as the desktop book.
const _wmMobileIds = { current: 0 };

// Blurred-bg + contained image: fills the frame for any aspect ratio.
const MobilePageImg = ({ src, style }) => {
  if (!src) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...style }}>
      {/* Blurred fill */}
      <img src={src} alt="" draggable={false} aria-hidden="true"
        onContextMenu={e => e.preventDefault()}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', filter: 'blur(22px) brightness(0.7) saturate(1.1)',
          transform: 'scale(1.12)', pointerEvents: 'none', userSelect: 'none' }} />
      {/* Actual image — never cropped */}
      <img src={src} alt="" draggable={false}
        onContextMenu={e => e.preventDefault()}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'contain', pointerEvents: 'none', userSelect: 'none' }} />
    </div>
  );
};

const MobileSinglePage = forwardRef(({ page, prevPage, nextPage, brand, canGoForward, canGoBackward, onForward, onBackward, artistUsername }, ref) => {
  const wmId = React.useRef(`wm-mob-${++_wmMobileIds.current}`).current;

  // ── Flip state ───────────────────────────────────────────────────────────────
  const [flipping, setFlipping]   = useState(null); // null | 'forward' | 'backward'
  const [angle, setAngle]         = useState(0);
  const rafRef                    = useRef(null);
  const touchRef                  = useRef(null);

  const snapTo = useCallback((from, to, cb) => {
    cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const dur   = 360;
    const step  = (now) => {
      const t      = Math.min(1, (now - start) / dur);
      const eased  = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const current = from + (to - from) * eased;
      setAngle(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        // First update parent page index so the new page image is ready
        cb?.();
        // Then remove the flip element a frame later to avoid flash
        requestAnimationFrame(() => { setFlipping(null); setAngle(0); });
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // Freeze image URLs when a flip starts so mid-animation prop changes don't glitch
  const flipSnapRef = useRef({ front: null, back: null, bg: null });

  const triggerFlip = useCallback((dir) => {
    if (flipping) return;
    if (dir === 'forward'  && !canGoForward)  return;
    if (dir === 'backward' && !canGoBackward) return;

    const curSrc  = resolveUrl(page);
    const nxtSrc  = resolveUrl(nextPage);
    const prvSrc  = resolveUrl(prevPage);

    if (dir === 'forward') {
      flipSnapRef.current = { front: curSrc, back: nxtSrc, bg: nxtSrc };
    } else {
      flipSnapRef.current = { front: prvSrc, back: curSrc, bg: curSrc };
    }

    // Forward: current page flies out left  (-6  → -180)
    // Backward: previous page slides in left (-170 →   0)
    const from = dir === 'forward' ? -6   : -170;
    const to   = dir === 'forward' ? -180 :    0;
    setFlipping(dir);
    setAngle(from);
    snapTo(from, to, dir === 'forward' ? onForward : onBackward);
  }, [flipping, canGoForward, canGoBackward, onForward, onBackward, snapTo]);

  // Expose flipForward / flipBackward to parent via ref
  useImperativeHandle(ref, () => ({
    flipForward:  () => triggerFlip('forward'),
    flipBackward: () => triggerFlip('backward'),
  }), [triggerFlip]);

  const onTouchStart = (e) => { touchRef.current = { x: e.touches[0].clientX, time: Date.now() }; };
  const onTouchEnd   = (e) => {
    if (!touchRef.current || flipping) return;
    const dx = e.changedTouches[0].clientX - touchRef.current.x;
    const dt = Date.now() - touchRef.current.time;
    touchRef.current = null;
    if (dx < -50 && dt < 450) triggerFlip('forward');
    if (dx >  50 && dt < 450) triggerFlip('backward');
  };

  const resolveUrl = (p) => p ? (p.preview || fmt(p.display || p.thumbnail || p.image_url_original)) : null;
  const src = resolveUrl(page);

  // Image sources come from the frozen snapRef during animation to avoid mid-flip glitch
  const flipFrontSrc = flipping ? flipSnapRef.current.front : null;
  const flipBackSrc  = flipping ? flipSnapRef.current.back  : null;
  const bgDuringSrc  = flipping ? flipSnapRef.current.bg    : null;

  const absAngle   = Math.abs(angle);
  const shadowPeak = 1 - Math.abs(absAngle - 90) / 90;

  return (
    <div
      style={{
        width: '100%', height: '100%', position: 'relative',
        borderRadius: 8, overflow: 'hidden',
        backgroundColor: '#fefcf8',
        boxShadow: '0 28px 60px rgba(0,0,0,0.50), 0 8px 24px rgba(0,0,0,0.32)',
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Static background page */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {flipping && bgDuringSrc && <MobilePageImg src={bgDuringSrc} />}
        {!flipping && src && <MobilePageImg src={src} />}
        {/* Watermark */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'overlay', opacity: 0.045, zIndex: 4 }}>
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <pattern id={wmId} x="0" y="0" width="200" height="100" patternUnits="userSpaceOnUse" patternTransform="rotate(-28 100 50)">
                <text x="100" y="54" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontFamily="sans-serif" fontWeight="600" fill="#000" opacity="1">sketchify — {artistUsername || 'protected'}</text>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${wmId})`} />
          </svg>
        </div>
      </div>

      {/* Flipping page card — GPU-composited for smooth animation */}
      {flipping && (
        <div style={{
          position: 'absolute', inset: 0,
          transformOrigin: 'left center',
          transform: `perspective(1400px) rotateY(${angle}deg)`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          zIndex: 10,
          boxShadow: `${shadowPeak * -16}px 0 ${shadowPeak * 44}px rgba(0,0,0,${(shadowPeak * 0.52).toFixed(2)})`,
        }}>
          {/* Front face */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', backgroundColor: '#fefcf8', overflow: 'hidden' }}>
            <MobilePageImg src={flipFrontSrc} />
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to left, rgba(255,255,255,${(shadowPeak * 0.12).toFixed(2)}) 0%, transparent 40%)`, pointerEvents: 'none', zIndex: 5 }} />
          </div>
          {/* Back face */}
          <div style={{ position: 'absolute', inset: 0, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', backgroundColor: '#fefaf4', overflow: 'hidden' }}>
            <MobilePageImg src={flipBackSrc} />
          </div>
        </div>
      )}

      {/* Tap zones */}
      {!flipping && (
        <>
          {canGoBackward && (
            <button onClick={() => triggerFlip('backward')}
              style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '35%', zIndex: 5, background: 'transparent', border: 'none', cursor: 'pointer' }}
              aria-label="Previous page" />
          )}
          {canGoForward && (
            <button onClick={() => triggerFlip('forward')}
              style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '35%', zIndex: 5, background: 'transparent', border: 'none', cursor: 'pointer' }}
              aria-label="Next page" />
          )}
        </>
      )}
    </div>
  );
});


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
                <div className="rounded-[20px] rounded-tl-sm px-4 py-3 shadow-[0_2px_12px_rgb(0,0,0,0.03)]"
                  style={{
                    backgroundColor: isOwner ? `${brand}0D` : "#FFFFFF",
                    border: `1px solid ${isOwner ? `${brand}30` : "#E2E8F0"}`,
                  }}>
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <p className="text-[12px] font-extrabold truncate" style={{ color: isOwner ? brand : "#0F172A" }}>
                      {name}{isOwner && <span style={{ fontSize: 9, fontWeight: 700, marginLeft: 6, color: brand, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>you</span>}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 flex-shrink-0 tracking-wide">{c.created_at}</p>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-relaxed break-words font-medium">{c.body}</p>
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
              <div className="flex-1 rounded-[20px] overflow-hidden transition-all duration-300"
                style={{
                  border: body ? `1px solid ${brand}60` : "1px solid #E2E8F0",
                  backgroundColor: body ? `${brand}05` : "#FFFFFF",
                  boxShadow: body ? `0 4px 15px ${brand}15` : "0 2px 10px rgba(0,0,0,0.02)",
                }}>
                <textarea
                  ref={inputRef}
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = (e.target.scrollHeight) + "px";
                  }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
                  placeholder="Write a comment… (Enter to send)"
                  maxLength={500}
                  rows={1}
                  className="w-full bg-transparent text-slate-800 placeholder-slate-400 outline-none resize-none px-4 py-3 font-medium transition-colors overflow-y-auto"
                  style={{ fontSize: 13, lineHeight: 1.6, fontFamily: "inherit", caretColor: brand, maxHeight: 150 }}
                />
                {body.trim() && (
                  <div className="flex items-center justify-between px-4 pb-3 pt-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <span className="text-[11px] font-bold text-slate-400">{body.length}/500</span>
                    <button type="submit" disabled={submitting}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all disabled:opacity-50 hover:scale-105"
                      style={{ backgroundColor: brand, boxShadow: `0 4px 12px ${brand}50` }}>
                      <Send size={12} strokeWidth={2.5} />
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
  const location = useLocation();
  const authUser  = useSelector((s) => s.auth?.user);
  const bookRef   = useRef(null);

  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [spread, setSpread]       = useState(0);
  const [pageIdx, setPageIdx]     = useState(0);
  const [panelTab, setPanelTab]   = useState("comments");
  const [panelOpen, setPanelOpen] = useState(false);
  const [isLiked, setIsLiked]     = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [liking, setLiking]       = useState(false);
  const [isSaved, setIsSaved]     = useState(false);
  const [saving, setSaving]       = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [dims, setDims]           = useState({ width: 0, height: 0 });
  const [isMobile, setIsMobile]   = useState(window.innerWidth < 768);

  useEffect(() => {
    setLoading(true);
    setData(null);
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

  useEffect(() => {
    setSpread(0);
    setPageIdx(0);
  }, [username, id]);

  const pages = data?.pages ?? [];
  const spreads = React.useMemo(() => {
    if (!pages.length) return [];
    const result = [[null, pages[0]]];
    for (let i = 1; i < pages.length; i += 2) {
      result.push([pages[i] ?? null, pages[i + 1] ?? null]);
    }
    return result;
  }, [pages]);

  // Resume at last read page (continue section / history / API)
  useEffect(() => {
    if (!pages.length || loading) return;

    const resumePageId =
      location.state?.last_page_id ??
      data?.resume_page_id ??
      null;

    if (!resumePageId) return;

    const pageIndex = pages.findIndex((p) => p.id === resumePageId);
    if (pageIndex < 0) return;

    setPageIdx(pageIndex);
    setSpread(pageIndexToSpread(pageIndex));
  }, [pages, loading, data?.resume_page_id, location.state?.last_page_id]);

  const totalSpreads = spreads.length;
  // On mobile: use page index instead of spread index
  const canGoForward = isMobile
    ? pageIdx < pages.length - 1
    : spread < totalSpreads - 1;
  const canGoBackward = isMobile ? pageIdx > 0 : spread > 0;

  const goForward = useCallback(() => {
    if (isMobile) {
      setPageIdx((i) => i + 1);
      return;
    }
    if (bookRef.current?.flipForward) {
      bookRef.current.flipForward();
    } else {
      setSpread((s) => s + 1);
    }
  }, [isMobile]);

  const goBackward = useCallback(() => {
    if (isMobile) {
      setPageIdx((i) => i - 1);
      return;
    }
    if (bookRef.current?.flipBackward) {
      bookRef.current.flipBackward();
    } else {
      setSpread((s) => s - 1);
    }
  }, [isMobile]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight" && canGoForward) goForward();
      if (e.key === "ArrowLeft" && canGoBackward) goBackward();
      if (e.key === "Escape") navigate(-1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [canGoForward, canGoBackward, navigate, goForward, goBackward]);

  const currentPageId = React.useMemo(() => {
    if (!pages.length) return null;
    if (isMobile) return pages[pageIdx]?.id ?? null;
    const pair = spreads[spread];
    if (!pair) return null;
    return (pair[1] ?? pair[0])?.id ?? null;
  }, [pages, pageIdx, spread, spreads, isMobile]);

  useEffect(() => {
    if (!authUser?.id || !currentPageId || !id) return undefined;

    const timer = window.setTimeout(() => {
      axiosInstance
        .post(`/sketchbooks/${id}/reading-progress`, { page_id: currentPageId })
        .then(() => {
          if (authUser?.id) {
            landingService.clearLandingCache(authUser.id);
          }
        })
        .catch(() => {});
    }, 600);

    return () => window.clearTimeout(timer);
  }, [authUser?.id, id, currentPageId]);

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
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (mobile) {
        // Single-page portrait mode: fill almost the full screen width
        const maxH = window.innerHeight - 220; // room for header + nav buttons + indicator
        const pageW = Math.min(window.innerWidth - 8, maxH * currentFormatAspect);
        setDims({ width: pageW, height: pageW / currentFormatAspect });
      } else {
        // Desktop double-spread
        const maxW = Math.min(window.innerWidth - 140, 1200);
        const maxH = window.innerHeight - 240;
        const pw = Math.min(maxW / 2, maxH * currentFormatAspect);
        setDims({ width: pw * 2, height: pw / currentFormatAspect });
      }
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

  const { sketchbook, artist, owned_licenses = [] } = data;
  const brand = artist.brand_color || "#6f63ff";
  const [leftPage, rightPage] = spreads[spread] ?? [null, null];
  const [prevLeft, prevRight] = spread > 0               ? (spreads[spread - 1] ?? [null, null]) : [null, null];
  const [nextLeft, nextRight] = spread < totalSpreads - 1 ? (spreads[spread + 1] ?? [null, null]) : [null, null];
  const shareUrl = `${window.location.origin}/profile/${username}/sketchbook/${id}/read`;
  const formatAspect = currentFormatAspect;

  return (
    <div className="fixed inset-0 z-50 flex" style={{
      fontFamily: "Poppins, sans-serif",
      background: "#F8F9FB",
    }}>
      {/* Book area */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Floating Premium Header */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 flex items-center justify-between px-3 py-2 pointer-events-none w-[calc(100%-2rem)] max-w-4xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/60"
          style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-3 pointer-events-auto pl-2">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0 bg-slate-100">
              {artist.avatar_url
                ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-[12px] font-bold text-white" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
              }
            </div>
            <div className="hidden sm:block pr-4">
              <p className="text-slate-900 font-bold text-[14px] leading-tight drop-shadow-sm">{sketchbook.title}</p>
              <p className="text-slate-500 text-[11px] font-medium tracking-wide">by {artist.display_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto pr-1">
            <button
              onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all shadow-sm hover:-translate-y-0.5 relative overflow-hidden group"
              style={isSaved
                ? { backgroundColor: brand, color: "#fff", boxShadow: `0 8px 20px ${brand}40` }
                : { backgroundColor: "#fff", color: "#475569", border: "1px solid #E2E8F0" }}
              title={isSaved ? "Remove from library" : "Save to library"}
            >
              {!isSaved && <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>}
              <Bookmark size={14} fill={isSaved ? "#fff" : "none"} strokeWidth={isSaved ? 2 : 2.5} className="relative z-10" />
              <span className="hidden sm:inline relative z-10">{isSaved ? "Saved" : "Save"}</span>
            </button>
            <button
              onClick={() => setPanelOpen((o) => !o)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all shadow-sm hover:-translate-y-0.5 relative overflow-hidden group"
              style={panelOpen
                ? { backgroundColor: brand, color: "#fff", boxShadow: `0 8px 20px ${brand}40` }
                : { backgroundColor: "#fff", color: "#475569", border: "1px solid #E2E8F0" }}
            >
              {!panelOpen && <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>}
              <MessageCircle size={14} fill={panelOpen ? "#fff" : "none"} strokeWidth={2.5} className="relative z-10" />
              <span className="hidden sm:inline relative z-10">{panelOpen ? "Close Panel" : "Comments"}</span>
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>
            <button
              onClick={() => setShareOpen(true)}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 hover:-translate-y-0.5 pointer-events-auto"
              title="Share flipbook"
            >
              <Share2 size={16} strokeWidth={2.5} />
            </button>
            {sketchbook.is_for_sale && (
              <button
                onClick={() => navigate(`/marketplace/${artist.username}/${sketchbook.id}`)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all shadow-sm hover:-translate-y-0.5 text-white"
                style={{ backgroundColor: brand, boxShadow: `0 8px 20px ${brand}40` }}
              >
                <DollarSign size={14} />
                <span className="hidden sm:inline">{owned_licenses.length > 0 ? "My License" : "Buy Download"}</span>
              </button>
            )}
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 hover:-translate-y-0.5 pointer-events-auto"
            >
              <X size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* ── Book canvas ── */}
        <div
          className="viewer-book-area flex-1 flex items-center justify-center relative"
          style={{
            padding: isMobile ? "80px 0px 100px" : "100px 40px 80px",
            maxWidth: "100%",
            overflow: "hidden",
          }}
        >
          {/* Subtle dynamic glow behind book */}
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            width: dims.width * 1.15, height: dims.height * 1.1, pointerEvents: "none",
            background: `radial-gradient(ellipse, ${brand}15 0%, transparent 60%)`,
            filter: "blur(50px)", transition: "width 0.2s, height 0.2s" }} />

          {/* Left nav arrow — only on desktop */}
          {!isMobile && (
          <button
            className={`viewer-nav-arrow absolute left-4 md:left-6 z-40 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 bg-white/90 backdrop-blur border border-white shadow-xl text-slate-700 ${canGoBackward ? "is-active" : ""}`}
            onMouseEnter={e => { if (canGoBackward) { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.color = brand; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.color = "#334155"; }}
            onClick={() => canGoBackward && goBackward()}
            aria-label="Previous pages"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>
          )}

          <div style={{ width: dims.width, height: dims.height, transition: "width 0.2s, height 0.2s", position: "relative" }}>
            {isMobile ? (
              // ── Mobile: Single-page portrait viewer ────────────────────────────
              <MobileSinglePage
                ref={bookRef}
                page={pages[pageIdx]}
                prevPage={pages[pageIdx - 1] ?? null}
                nextPage={pages[pageIdx + 1] ?? null}
                brand={brand}
                canGoForward={canGoForward}
                canGoBackward={canGoBackward}
                onForward={() => setPageIdx(i => i + 1)}
                onBackward={() => setPageIdx(i => i - 1)}
                artistUsername={artist.username}
              />
            ) : (
              // ── Desktop: Double-spread book ─────────────────────────────────
              <RealBook
                ref={bookRef}
                leftPage={leftPage} rightPage={rightPage}
                prevLeft={prevLeft} prevRight={prevRight}
                nextLeft={nextLeft} nextRight={nextRight}
                brand={brand}
                canGoForward={canGoForward} canGoBackward={canGoBackward}
                onForward={() => setSpread((s) => s + 1)}
                onBackward={() => setSpread((s) => s - 1)}
                artistUsername={artist.username}
              />
            )}
          </div>

          {/* Right nav arrow — only on desktop */}
          {!isMobile && (
          <button
            className={`viewer-nav-arrow absolute right-4 md:right-6 z-40 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 bg-white/90 backdrop-blur border border-white shadow-xl text-slate-700 ${canGoForward ? "is-active" : ""}`}
            onMouseEnter={e => { if (canGoForward) { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.color = brand; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.color = "#334155"; }}
            onClick={() => canGoForward && goForward()}
            aria-label="Next pages"
          >
            <ChevronRight size={22} strokeWidth={2.5} />
          </button>
          )}
        </div>

        {/* Spread / page indicator */}
        <div className="absolute bottom-5 left-0 right-0 flex flex-col items-center gap-2 z-20 pointer-events-none">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: isMobile ? pages.length : spreads.length }).map((_, i) => (
              <div key={i} className="rounded-full transition-all duration-300"
                style={{
                  width: i === (isMobile ? pageIdx : spread) ? 18 : 5, height: 5,
                  backgroundColor: i === (isMobile ? pageIdx : spread) ? brand : "#CBD5E1",
                  boxShadow: i === (isMobile ? pageIdx : spread) ? `0 0 6px ${brand}60` : "none",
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
            {isMobile
              ? `Page ${pageIdx + 1} of ${pages.length}`
              : spread === 0
                ? `Page 1 of ${pages.length}`
                : (() => {
                    const start = spread * 2;
                    const end = Math.min(spread * 2 + 1, pages.length - 1) + 1;
                    return start === end
                      ? `Page ${end} of ${pages.length}`
                      : `Pages ${start}–${end} of ${pages.length}`;
                  })()
            }
          </div>
          {!isMobile && pages.length > 1 && (
            <p className="text-[10px] text-slate-400 tracking-wide">
              Drag a page · click left/right · use arrow keys
            </p>
          )}
          {/* Mobile prev/next nav buttons — shown below indicator */}
          {isMobile && (
            <div className="flex items-center gap-4 mt-1">
              <button
                onClick={() => canGoBackward && goBackward()}
                disabled={!canGoBackward}
                className="w-11 h-11 rounded-full flex items-center justify-center transition-all bg-white/90 backdrop-blur border border-white shadow-lg text-slate-700 disabled:opacity-30"
                style={{ color: canGoBackward ? brand : undefined }}
                aria-label="Previous page"
              >
                <ChevronLeft size={20} strokeWidth={2.5} />
              </button>
              <button
                onClick={() => canGoForward && goForward()}
                disabled={!canGoForward}
                className="w-11 h-11 rounded-full flex items-center justify-center transition-all bg-white/90 backdrop-blur border border-white shadow-lg text-slate-700 disabled:opacity-30"
                style={{ color: canGoForward ? brand : undefined }}
                aria-label="Next page"
              >
                <ChevronRight size={20} strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Side panel — desktop only fixed side column; mobile: bottom sheet overlay */}
      {panelOpen && (
        isMobile ? (
          // ── Mobile bottom sheet ────────────────────────────────────────────────
          <div
            className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl bg-white shadow-2xl border-t border-slate-200"
            style={{ maxHeight: '70vh' }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-slate-300" />
            </div>
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className="flex gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 shadow-inner">
                {['comments', 'info'].map((tab) => (
                  <button key={tab} onClick={() => setPanelTab(tab)}
                    className="px-5 py-1.5 rounded-lg text-[13px] font-bold capitalize transition-all"
                    style={panelTab === tab
                      ? { backgroundColor: 'white', color: '#0F172A', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }
                      : { color: '#64748B', backgroundColor: 'transparent' }}>
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleLike} disabled={liking}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all"
                  style={{ backgroundColor: isLiked ? '#FFF1F2' : '#F8FAFC', border: isLiked ? '1px solid #FDA4AF' : '1px solid #E2E8F0', color: isLiked ? '#E11D48' : '#64748B' }}>
                  <Heart size={14} fill={isLiked ? '#E11D48' : 'none'} strokeWidth={isLiked ? 2 : 2.5} />
                  <span className="text-[13px] font-extrabold">{likesCount}</span>
                </button>
                <button onClick={() => setPanelOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0" style={{ scrollbarWidth: 'thin' }}>
              {panelTab === 'comments'
                ? <CommentPanel username={username} id={id} artist={artist} brand={brand} allowComments={sketchbook.allow_comments !== false} authUser={authUser} />
                : (
                  <div className="px-5 py-5 flex flex-col gap-6 bg-[#FAFAFA]" style={{ scrollbarWidth: 'thin' }}>
                    {/* Title + meta badges */}
                    <div className="flex flex-col gap-2">
                      <h1 className="text-slate-900 font-extrabold text-[20px] leading-tight tracking-tight">{sketchbook.title}</h1>
                      <div className="flex items-center gap-2 flex-wrap">
                        {sketchbook.category && (
                          <span className="text-[12px] font-bold px-3 py-1 rounded-lg"
                            style={{ backgroundColor: `${brand}15`, color: brand, border: `1px solid ${brand}30` }}>
                            {sketchbook.category}
                          </span>
                        )}
                        {sketchbook.paper_format && (
                          <span className="text-[12px] font-bold px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 shadow-sm">
                            {sketchbook.paper_format}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metrics grid */}
                    <div className="grid grid-cols-3 gap-2.5">
                      {[{ label: 'Pages', value: sketchbook.page_count }, { label: 'Likes', value: likesCount }, { label: 'Views', value: sketchbook.views_count ?? 0 }].map(({ label, value }) => (
                        <div key={label} className="bg-white rounded-2xl p-3.5 flex flex-col items-center justify-center border border-slate-200 shadow-sm">
                          <p className="text-slate-900 font-extrabold text-[18px]">{value}</p>
                          <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider mt-1">{label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Description */}
                    {sketchbook.description && (
                      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: brand }} />
                        <p className="text-slate-700 text-[13px] leading-relaxed font-medium">{sketchbook.description}</p>
                      </div>
                    )}

                    {/* Technique tags */}
                    {sketchbook.technique_tags?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {sketchbook.technique_tags.map((t) => (
                          <span key={t} className="text-[12px] font-bold px-3 py-1.5 rounded-lg cursor-default"
                            style={{ backgroundColor: `${brand}15`, color: brand, border: `1px solid ${brand}30` }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

                    {/* Artist row */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer"
                      onClick={() => navigate(`/profile/${artist.username}`)}>
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-md">
                          {artist.avatar_url
                            ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-white text-[15px] font-bold" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
                          }
                        </div>
                        <div>
                          <p className="text-slate-900 font-extrabold text-[13px]">{artist.display_name}</p>
                          <p className="text-slate-400 text-[11px] font-medium">@{artist.username}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </div>
                  </div>
                )
              }
            </div>
          </div>
        ) : (
          // ── Desktop side panel ─────────────────────────────────────────────────
          <div className="flex flex-col flex-shrink-0 border-l border-slate-200 bg-white shadow-2xl relative z-40"
            style={{ width: "min(100vw, 360px)" }}>
          
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur sticky top-0 z-10">
            <div className="flex gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 shadow-inner">
              {["comments", "info"].map((tab) => (
                <button key={tab} onClick={() => setPanelTab(tab)}
                  className="px-5 py-1.5 rounded-lg text-[13px] font-bold capitalize transition-all"
                  style={panelTab === tab
                    ? { backgroundColor: "white", color: "#0F172A", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }
                    : { color: "#64748B", backgroundColor: "transparent" }}>
                  {tab}
                </button>
              ))}
            </div>
            <button onClick={handleLike} disabled={liking}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all hover:scale-105"
              style={{ backgroundColor: isLiked ? "#FFF1F2" : "#F8FAFC", border: isLiked ? "1px solid #FDA4AF" : "1px solid #E2E8F0", color: isLiked ? "#E11D48" : "#64748B" }}>
              <Heart size={14} fill={isLiked ? "#E11D48" : "none"} strokeWidth={isLiked ? 2 : 2.5} />
              <span className="text-[13px] font-extrabold">{likesCount}</span>
            </button>
          </div>

          {panelTab === "comments"
            ? <CommentPanel
                username={username} id={id} artist={artist} brand={brand}
                allowComments={sketchbook.allow_comments !== false}
                authUser={authUser}
              />
            : (
              <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-8 min-h-0 bg-[#FAFAFA]"
                style={{ scrollbarWidth: "thin" }}>

                {/* Title + meta */}
                <div className="flex flex-col gap-3">
                  <h1 className="text-slate-900 font-extrabold text-[22px] leading-tight tracking-tight drop-shadow-sm">{sketchbook.title}</h1>
                  <div className="flex items-center gap-2 flex-wrap">
                    {sketchbook.category && (
                      <span className="text-[12px] font-bold px-3 py-1 rounded-lg"
                        style={{ backgroundColor: `${brand}15`, color: brand, border: `1px solid ${brand}30` }}>
                        {sketchbook.category}
                      </span>
                    )}
                    {sketchbook.paper_format && (
                      <span className="text-[12px] font-bold px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 shadow-sm">
                        {sketchbook.paper_format}
                      </span>
                    )}
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Pages", value: sketchbook.page_count },
                    { label: "Likes", value: likesCount },
                    { label: "Views", value: sketchbook.views_count ?? 0 },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                      <p className="text-slate-900 font-extrabold text-[20px]">{value}</p>
                      <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mt-1">{label}</p>
                    </div>
                  ))}
                </div>

                {/* Description */}
                {sketchbook.description && (
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: brand }}></div>
                    <p className="text-slate-700 text-[14px] leading-relaxed font-medium">{sketchbook.description}</p>
                  </div>
                )}

                {/* Tags */}
                {sketchbook.technique_tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sketchbook.technique_tags.map((t) => (
                      <span key={t} className="text-[12px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-default" style={{ backgroundColor: `${brand}15`, color: brand, border: `1px solid ${brand}30` }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Vertical Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>

                {/* Artist row */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between group hover:border-[#CBD5E1] transition-colors cursor-pointer" onClick={() => navigate(`/profile/${artist.username}`)}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-md">
                      {artist.avatar_url
                        ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-white text-[16px] font-bold" style={{ backgroundColor: brand }}>{artist.display_name?.[0]?.toUpperCase()}</div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-900 font-extrabold text-[14px] truncate group-hover:text-slate-700">{artist.display_name}</p>
                      <p className="text-slate-400 text-[12px] font-medium">@{artist.username}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                </div>

              </div>
            )
          }
          </div>
        )
      )}

      {/* Share Modal */}
      {shareOpen && (
        <ShareModal url={shareUrl} title={sketchbook.title} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
};

export default SketchbookViewer;
