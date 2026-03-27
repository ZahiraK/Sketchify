import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  X, Heart, MessageCircle, Lock, DollarSign, Send, Trash2, Tag,
} from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const fmt = (url) =>
  url && !url.startsWith("http") ? `http://127.0.0.1:8000/storage/${url}` : url;

// ── Comment Panel ─────────────────────────────────────────────────────────────
const CommentPanel = ({ username, id, artist, brand, allowComments, authUser }) => {
  const [comments, setComments]     = useState([]);
  const [body, setBody]             = useState("");
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);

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
    } catch { toast.error("Failed to delete"); }
  };

  if (!allowComments) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <p className="text-white/30 text-[13px]">Artist has disabled comments.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0" style={{ scrollbarWidth: "thin" }}>
        {loading && <p className="text-white/30 text-[13px] text-center py-4">Loading…</p>}
        {!loading && comments.length === 0 && (
          <p className="text-white/25 text-[13px] text-center py-8">No comments yet — be the first!</p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="flex gap-2.5 items-start group">
            <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 border border-white/10">
              {c.user.avatar_url
                ? <img src={fmt(c.user.avatar_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: brand }}>
                    {c.user.display_name?.[0]?.toUpperCase()}
                  </div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <p className="text-[12px] font-bold text-white/75 truncate">{c.user.display_name || c.user.username}</p>
                <p className="text-[10px] text-white/25 flex-shrink-0">{c.created_at}</p>
              </div>
              <p className="text-[13px] text-white/50 leading-relaxed break-words">{c.body}</p>
            </div>
            {(authUser?.username === c.user.username || authUser?.username === artist.username) && (
              <button onClick={() => remove(c.id)} className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all flex-shrink-0 mt-0.5">
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 p-3 flex-shrink-0">
        {authUser ? (
          <form onSubmit={submit} className="flex gap-2 items-center">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Add a comment…"
              maxLength={500}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[13px] text-white placeholder-white/25 outline-none focus:border-white/25"
            />
            <button type="submit" disabled={submitting || !body.trim()}
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 disabled:opacity-40"
              style={{ backgroundColor: brand }}>
              <Send size={13} className="text-white" />
            </button>
          </form>
        ) : (
          <p className="text-[12px] text-white/30 text-center">
            <span className="font-semibold text-white/55 underline cursor-pointer">Sign in</span> to comment
          </p>
        )}
      </div>
    </div>
  );
};

// ── Page image helper ─────────────────────────────────────────────────────────
const PageImg = ({ page, style }) => {
  if (!page) return (
    <div style={{ background: "linear-gradient(160deg,#1c1c1c,#242424)", width: "100%", height: "100%", ...style }} />
  );
  const src = fmt(page.display || page.thumbnail || page.image_url_original);
  return src
    ? <img src={src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", userSelect: "none", WebkitUserSelect: "none", ...style }} />
    : <div style={{ background: "#1c1c1c", width: "100%", height: "100%", ...style }} />;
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
  const bookRef       = useRef(null);
  const flipRef       = useRef(null);
  const rafRef        = useRef(null);

  // drag state: null | { side, live angle (deg), snapping, snapTarget }
  const [drag, setDrag]           = useState(null);
  const [hoverSide, setHoverSide] = useState(null); // 'left' | 'right' | null
  const [curl, setCurl]           = useState(0);    // 0..1 corner curl intensity

  const getAngle = useCallback((clientX) => {
    if (!bookRef.current) return 0;
    const rect = bookRef.current.getBoundingClientRect();
    const spineX  = rect.left + rect.width * 0.5;
    if (drag?.side === "right") {
      const rightEdge = rect.right;
      const travel    = rightEdge - spineX;
      const progress  = (rightEdge - clientX) / travel;
      return Math.max(-180, Math.min(0, progress * -180));
    } else {
      const leftEdge  = rect.left;
      const travel    = spineX - leftEdge;
      const progress  = (clientX - leftEdge) / travel;
      return Math.max(0, Math.min(180, progress * 180));
    }
  }, [drag?.side]);

  // Smooth snap animation via rAF
  const snapTo = useCallback((fromAngle, toAngle, cb) => {
    const start = performance.now();
    const dur   = 320; // ms
    const step  = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease in-out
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
      const angle = getAngle(e.clientX);
      const thresh = drag.side === "right" ? -90 : 90;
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
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [drag, getAngle, snapTo, onForward, onBackward]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const startDrag = (e, side) => {
    if (side === "right" && !canGoForward)  return;
    if (side === "left"  && !canGoBackward) return;
    e.preventDefault();
    setDrag({ side, angle: 0, snapping: false });
  };

  const onMouseMove = (e) => {
    if (!bookRef.current || drag) return;
    const rect = bookRef.current.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width;
    const side = xRel < 0.5 ? "left" : "right";
    setHoverSide(side);
    // Corner curl: how close to the corner (bottom edge + near hinge)
    const closestCornerProgress = Math.max(0, Math.min(1, 1 - Math.abs(xRel - (side === "right" ? 1 : 0)) * 3.5));
    setCurl(closestCornerProgress);
  };

  const angle = drag?.angle ?? 0;
  const isDraggingRight   = drag?.side === "right";
  const isDraggingLeft    = drag?.side === "left";
  const isDragging        = !!drag;

  // Dynamic shadow for flipping page — peaks at 90° (most folded)
  const absAngle    = Math.abs(angle);
  const shadowPeak  = 1 - Math.abs(absAngle - 90) / 90; // 0 at 0° and 180°, 1 at 90°
  const flipShadow  = `${shadowPeak * -14}px 0 ${shadowPeak * 40}px rgba(0,0,0,${shadowPeak * 0.65})`;

  const SPINE = {
    width: "20px",
    flexShrink: 0,
    background: "linear-gradient(to right,rgba(0,0,0,0.8) 0%,rgba(80,80,80,0.35) 40%,rgba(80,80,80,0.35) 60%,rgba(0,0,0,0.8) 100%)",
    zIndex: 5,
    position: "relative",
  };

  // Which page is the "back face" (arriving content) of the flipping card
  const backFacePage = isDraggingRight ? nextLeft : prevRight;
  const frontFacePage = isDraggingRight ? rightPage : leftPage;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", perspective: "2400px" }} onMouseMove={onMouseMove} onMouseLeave={() => { setHoverSide(null); setCurl(0); }}>
      {/* Ambient book shadow */}
      <div style={{
        position: "absolute", bottom: "-30px", left: "5%", right: "5%",
        height: "40px",
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, transparent 70%)",
        filter: "blur(12px)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* Paper texture SVG filter */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feBlend in="SourceGraphic" in2="grayNoise" mode="multiply" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Main book frame */}
      <div
        ref={bookRef}
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          borderRadius: "4px",
          boxShadow: "0 30px 80px rgba(0,0,0,0.85), 0 10px 30px rgba(0,0,0,0.6)",
          transformStyle: "preserve-3d",
          cursor: isDragging ? "grabbing"
            : hoverSide === "right" && canGoForward ? "grab"
            : hoverSide === "left"  && canGoBackward ? "grab"
            : "default",
          userSelect: "none",
        }}
        onMouseDown={(e) => {
          if (!bookRef.current) return;
          const rect = bookRef.current.getBoundingClientRect();
          const xRel = (e.clientX - rect.left) / rect.width;
          startDrag(e, xRel < 0.5 ? "left" : "right");
        }}
      >
        {/* ── Left page ──────────────────────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "hidden",
            borderRadius: "3px 0 0 3px",
            boxShadow: "inset -8px 0 20px rgba(0,0,0,0.35)",
          }}
        >
          {/* Arriving page shows underneath when doing backward flip */}
          {isDraggingLeft && (
            <div style={{ position: "absolute", inset: 0 }}>
              <PageImg page={prevLeft} />
            </div>
          )}
          <PageImg page={isDragging && !isDraggingLeft ? (isDraggingRight ? leftPage : prevLeft) : leftPage} />

          {/* Binding inner shadow */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, transparent 90%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />

          {/* Paper grain */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />

          {/* Corner curl hint — bottom-right corner of left page */}
          {hoverSide === "left" && canGoBackward && !isDragging && (
            <div style={{
              position: "absolute", bottom: 0, right: 0,
              width: `${curl * 44 + 8}px`, height: `${curl * 44 + 8}px`,
              background: `conic-gradient(from 225deg, transparent 75deg, rgba(200,190,170,${curl * 0.5}) 75deg)`,
              pointerEvents: "none",
              transition: "width 0.1s, height 0.1s",
            }} />
          )}
        </div>

        {/* ── Spine ──────────────────────────────────────────────────────── */}
        <div style={SPINE}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)" }} />
        </div>

        {/* ── Right page ─────────────────────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "hidden",
            borderRadius: "0 3px 3px 0",
            boxShadow: "inset 8px 0 20px rgba(0,0,0,0.35)",
          }}
        >
          {/* Arriving page shows underneath when doing forward flip */}
          {isDraggingRight && (
            <div style={{ position: "absolute", inset: 0 }}>
              <PageImg page={nextRight} />
            </div>
          )}
          <PageImg page={isDraggingLeft ? rightPage : rightPage} />

          {/* Paper grain */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />

          {/* Paywall overlay */}
          {isPaywalled && !isDragging && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(4px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: "0 3px 3px 0" }}>
              <Lock size={28} style={{ color: "rgba(255,255,255,0.4)", marginBottom: 12 }} />
              <p style={{ color: "rgba(255,255,255,0.75)", fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Content Locked</p>
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginBottom: 20, textAlign: "center", maxWidth: 130, lineHeight: 1.5 }}>Purchase to unlock all pages</p>
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onUnlock(); }}
                style={{ background: brand, color: "#fff", border: "none", borderRadius: 12, padding: "10px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, boxShadow: `0 6px 20px ${brand}50` }}
              >
                <DollarSign size={14} /> MAD {price}
              </button>
            </div>
          )}

          {/* Binding inner shadow */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to left, transparent 90%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />

          {/* Corner curl hint — bottom-left corner of right page */}
          {hoverSide === "right" && canGoForward && !isDragging && !isPaywalled && (
            <div style={{
              position: "absolute", bottom: 0, left: 0,
              width: `${curl * 44 + 8}px`, height: `${curl * 44 + 8}px`,
              background: `conic-gradient(from 315deg, transparent 75deg, rgba(200,190,170,${curl * 0.5}) 75deg)`,
              pointerEvents: "none",
              transition: "width 0.1s, height 0.1s",
            }} />
          )}
        </div>

        {/* ── Live-drag flipping page (3D card) ─────────────────────────── */}
        {isDragging && (
          <div
            ref={flipRef}
            style={{
              position: "absolute",
              top: 0, bottom: 0,
              // For forward flip: starts on right side of spine
              [isDraggingRight ? "left" : "right"]: "calc(50% + 10px)",
              width: "calc(50% - 10px)",
              transformOrigin: isDraggingRight ? "left center" : "right center",
              transform: `perspective(2400px) rotateY(${angle}deg)`,
              transformStyle: "preserve-3d",
              zIndex: 20,
              willChange: "transform",
              boxShadow: isDraggingRight ? flipShadow : flipShadow.replace("-14px", "14px"),
            }}
          >
            {/* Front face */}
            <div style={{
              position: "absolute", inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              overflow: "hidden",
              borderRadius: isDraggingRight ? "0 3px 3px 0" : "3px 0 0 3px",
            }}>
              <PageImg page={frontFacePage} />
              {/* Paper grain on flipping page */}
              <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />
              {/* Highlight on the folding edge */}
              <div style={{
                position: "absolute", inset: 0,
                background: isDraggingRight
                  ? `linear-gradient(to left, rgba(255,255,255,${shadowPeak * 0.12}) 0%, transparent 30%)`
                  : `linear-gradient(to right, rgba(255,255,255,${shadowPeak * 0.12}) 0%, transparent 30%)`,
                pointerEvents: "none",
              }} />
            </div>

            {/* Back face */}
            <div style={{
              position: "absolute", inset: 0,
              transform: isDraggingRight ? "rotateY(180deg)" : "rotateY(-180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              overflow: "hidden",
              borderRadius: isDraggingRight ? "3px 0 0 3px" : "0 3px 3px 0",
            }}>
              <PageImg page={backFacePage} />
              <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />
              {/* Edge highlight on back */}
              <div style={{
                position: "absolute", inset: 0,
                background: isDraggingRight
                  ? `linear-gradient(to right, rgba(255,255,255,${shadowPeak * 0.1}) 0%, transparent 25%)`
                  : `linear-gradient(to left, rgba(255,255,255,${shadowPeak * 0.1}) 0%, transparent 25%)`,
                pointerEvents: "none",
              }} />
            </div>

            {/* Mid-fold darkness (page depth) */}
            <div style={{
              position: "absolute", inset: 0, pointerEvents: "none",
              background: `radial-gradient(ellipse at ${isDraggingRight ? "0%" : "100%"} 50%, rgba(0,0,0,${shadowPeak * 0.45}) 0%, transparent 70%)`,
            }} />
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main Viewer ───────────────────────────────────────────────────────────────
const SketchbookViewer = ({ backToPrefix = "" }) => {
  const { username, id } = useParams();
  const navigate = useNavigate();
  const authUser = useSelector((s) => s.auth?.user);

  const [data, setData]             = useState(null);
  const [loading, setLoading]       = useState(true);
  const [spread, setSpread]         = useState(0);
  const [panelTab, setPanelTab]     = useState("comments");
  const [panelOpen, setPanelOpen]   = useState(true);
  const [isLiked, setIsLiked]       = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [liking, setLiking]         = useState(false);

  useEffect(() => {
    axiosInstance.get(`/profile/${username}/sketchbooks/${id}`)
      .then((r) => { setData(r.data); setLikesCount(r.data.sketchbook?.likes_count ?? 0); })
      .catch(() => { toast.error("Not found."); navigate(-1); })
      .finally(() => setLoading(false));
  }, [username, id]);

  const pages = data?.pages ?? [];
  const spreads = [];
  for (let i = 0; i < pages.length; i += 2) spreads.push([pages[i] ?? null, pages[i + 1] ?? null]);
  const totalSpreads  = spreads.length;
  const canGoForward  = spread < totalSpreads - 1 && !data?.is_paywalled;
  const canGoBackward = spread > 0;

  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight" && canGoForward)  setSpread((s) => s + 1);
      if (e.key === "ArrowLeft"  && canGoBackward) setSpread((s) => s - 1);
      if (e.key === "Escape")                       navigate(-1);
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

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    );
  }
  if (!data) return null;

  const { sketchbook, artist, is_paywalled } = data;
  const brand = artist.brand_color || "#6366F1";
  const [leftPage, rightPage] = spreads[spread] ?? [null, null];
  const [prevLeft, prevRight] = spread > 0               ? (spreads[spread - 1] ?? [null, null]) : [null, null];
  const [nextLeft, nextRight] = spread < totalSpreads - 1 ? (spreads[spread + 1] ?? [null, null]) : [null, null];
  const spreadIsPaywalled     = is_paywalled && spread === totalSpreads - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#0D0D0D" }}
    >
      {/* Book area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Top bar */}
        <div
          className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.75), transparent)" }}
        >
          <div className="flex items-center gap-3 pointer-events-auto">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/15 flex-shrink-0">
              {artist.avatar_url
                ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: brand }}>
                    {artist.display_name?.[0]?.toUpperCase()}
                  </div>
              }
            </div>
            <div>
              <p className="text-white font-bold text-[13px] drop-shadow leading-tight">{sketchbook.title}</p>
              <p className="text-white/45 text-[11px]">by {artist.display_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => setPanelOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold text-white transition-all"
              style={{ backgroundColor: panelOpen ? brand : "rgba(255,255,255,0.09)" }}
            >
              <MessageCircle size={13} />
              <span className="hidden sm:inline">{panelOpen ? "Hide" : "Comments"}</span>
            </button>
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full flex items-center justify-center bg-white/9 hover:bg-white/18 transition-all">
              <X size={16} className="text-white" />
            </button>
          </div>
        </div>

        {/* Book */}
        <div
          className="flex-1 flex items-center justify-center"
          style={{ padding: "60px 40px 60px", maxWidth: "100%", overflow: "hidden" }}
        >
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
        </div>

        {/* Spread counter */}
        <div className="absolute bottom-5 left-0 right-0 flex justify-center z-20 pointer-events-none">
          <div className="px-4 py-1.5 rounded-full border border-white/10 text-[11px] font-bold text-white/40"
            style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(10px)" }}>
            Pages {spread * 2 + 1}–{Math.min(spread * 2 + 2, pages.length)} of {pages.length}
          </div>
        </div>
      </div>

      {/* Social panel */}
      {panelOpen && (
        <div
          className="flex flex-col flex-shrink-0 border-l border-white/10"
          style={{ width: "min(100vw, 320px)", backgroundColor: "#111" }}
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <div className="flex gap-1 bg-white/5 rounded-lg p-0.5">
              {["comments", "info"].map((tab) => (
                <button key={tab} onClick={() => setPanelTab(tab)}
                  className="px-3 py-1.5 rounded-md text-[12px] font-semibold capitalize transition-all"
                  style={panelTab === tab ? { backgroundColor: brand, color: "#fff" } : { color: "rgba(255,255,255,0.38)" }}>
                  {tab}
                </button>
              ))}
            </div>
            <button onClick={handleLike} disabled={liking}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all"
              style={{ backgroundColor: isLiked ? "#FFF1F2" : "transparent", borderColor: isLiked ? "#FDA4AF" : "rgba(255,255,255,0.13)", color: isLiked ? "#E11D48" : "rgba(255,255,255,0.45)" }}>
              <Heart size={13} fill={isLiked ? "#E11D48" : "none"} />
              <span className="text-[12px] font-bold">{likesCount}</span>
            </button>
          </div>

          {panelTab === "comments"
            ? <CommentPanel username={username} id={id} artist={artist} brand={brand} allowComments={sketchbook.allowComments !== false} authUser={authUser} />
            : (
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/22 mb-1">Title</p>
                  <p className="text-white font-bold text-[18px] leading-tight">{sketchbook.title}</p>
                </div>
                {sketchbook.description && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/22 mb-1">About</p>
                    <p className="text-white/48 text-[13px] leading-relaxed">{sketchbook.description}</p>
                  </div>
                )}
                {sketchbook.technique_tags?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/22 mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {sketchbook.technique_tags.map((t) => (
                        <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-semibold text-white/45">
                          <Tag size={9} />{t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {[["Pages", sketchbook.page_count], ["Likes", likesCount], ["Views", sketchbook.views_count ?? 0]].map(([l, v]) => (
                    <div key={l} className="bg-white/5 rounded-xl p-3 text-center">
                      <p className="text-white font-bold text-[18px]">{v}</p>
                      <p className="text-white/28 text-[10px] mt-0.5">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-white/17 flex-shrink-0">
                    {artist.avatar_url
                      ? <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: brand }}>
                          {artist.display_name?.[0]?.toUpperCase()}
                        </div>
                    }
                  </div>
                  <div>
                    <p className="text-white/28 text-[10px]">Artist</p>
                    <p className="text-white font-bold text-[13px]">{artist.display_name}</p>
                  </div>
                </div>
              </div>
            )
          }
        </div>
      )}
    </div>
  );
};

export default SketchbookViewer;
