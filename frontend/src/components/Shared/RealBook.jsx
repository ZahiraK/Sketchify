import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { Lock, DollarSign } from "lucide-react";
import "../../styles/reader.css";
import { formatCurrency } from "../../utils/currency";

const fmt = (url) => {
  if (!url) return url;
  if (url.startsWith('blob:')) return url;
  if (url.startsWith('data:')) return url;
  if (url.startsWith('http://localhost')) {
    return url
      .replace('http://localhost:8000', 'http://127.0.0.1:8000')
      .replace('http://localhost:80', 'http://127.0.0.1:8000')
      .replace('http://localhost/', 'http://127.0.0.1:8000/')
      .replace('http://localhost', 'http://127.0.0.1:8000');
  }
  if (url.startsWith('http')) return url;
  if (url.startsWith('/storage/')) return `http://127.0.0.1:8000${url}`;
  return `http://127.0.0.1:8000/storage/${url}`;
};

const emptyBg = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.04'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E\")";

// ── Page image helper ─────────────────────────────────────────────────────────
// Renders: The image filling the page area or matching the sketch paper exactly.
const PageImg = ({ page, style }) => {
  if (!page) return (
    <div style={{ backgroundColor: "#fdf9f3", width: "100%", height: "100%",
      backgroundImage: emptyBg,
      backgroundSize: "250px", ...style }} />
  );

  const src = page.preview || fmt(page.display || page.thumbnail || page.image_url_original);
  if (!src) return <div style={{ backgroundColor: "#fdf9f3", width: "100%", height: "100%", backgroundImage: emptyBg, backgroundSize: "250px", ...style }} />;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", backgroundColor: "#fdf9f3", backgroundImage: emptyBg, backgroundSize: "250px", ...style }}>
      {/* Main image — fills the page area naturally */}
      <img
        src={src} alt="" draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          position: "absolute", inset: 0,
          width: "100%", height: "100%",
          objectFit: "cover",
          userSelect: "none", WebkitUserSelect: "none",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};


// Unique IDs prevent SVG pattern collisions between left/right pages rendered simultaneously
let _wmId = 0;
const WatermarkOverlay = ({ username }) => {
  // Stable ref so the id doesn't change on re-render
  const id = React.useRef(`wm-${++_wmId}`).current;
  // Pattern tile: 200x100, text centered, rotated -28deg around tile center
  const patternId = id;
  const cx = 100; // half of pattern width 200
  const cy = 50;  // half of pattern height 100
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        overflow: "hidden",
        mixBlendMode: "overlay",
        opacity: 0.045,
        zIndex: 3,
      }}
    >
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <pattern
            id={patternId}
            x="0" y="0"
            width="200" height="100"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(-28 ${cx} ${cy})`}
          >
            <text
              x={cx} y={cy + 4}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontFamily="sans-serif"
              fontWeight="600"
              fill="#000"
              opacity="1"
            >
              sketchify — {username || "protected"}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};

// ── The Real Book Spread ───────────────────────────────────────────────────────
const RealBook = forwardRef(({
  leftPage, rightPage,
  prevLeft, prevRight,
  nextLeft, nextRight,
  brand, canGoForward, canGoBackward,
  onForward, onBackward,
  isPaywalled, price, onUnlock,
  artistUsername, // for watermark
}, ref) => {
  const bookRef = useRef(null);
  const flipRef = useRef(null);
  const rafRef  = useRef(null);
  const touchRef = useRef(null);
  const flippingRef = useRef(false);
  const dragListenersRef = useRef(null);

  const [drag, setDrag]           = useState(null);
  const [hoverSide, setHoverSide] = useState(null);
  const [curl, setCurl]           = useState(0);

  const getCornerSide = useCallback((clientX, clientY) => {
    if (!bookRef.current) return null;
    const rect = bookRef.current.getBoundingClientRect();
    const xRel = (clientX - rect.left) / rect.width;
    const yRel = (clientY - rect.top) / rect.height;
    if (yRel < 0.54) return null;
    if (xRel >= 0.52 && canGoForward && !isPaywalled) return "right";
    if (xRel <= 0.48 && canGoBackward) return "left";
    return null;
  }, [canGoForward, canGoBackward, isPaywalled]);

  const getAngleForSide = useCallback((side, clientX) => {
    if (!bookRef.current) return 0;
    const rect   = bookRef.current.getBoundingClientRect();
    const spineX = rect.left + rect.width * 0.5;
    if (side === "right") {
      const rightEdge = rect.right;
      const travel    = rightEdge - spineX;
      const progress  = (rightEdge - clientX) / travel;
      return Math.max(-180, Math.min(0, progress * -180));
    }
    const leftEdge = rect.left;
    const travel   = spineX - leftEdge;
    const progress = (clientX - leftEdge) / travel;
    return Math.max(0, Math.min(180, progress * 180));
  }, []);

  const detachDragListeners = useCallback(() => {
    if (dragListenersRef.current) {
      dragListenersRef.current();
      dragListenersRef.current = null;
    }
  }, []);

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

  const runFlip = useCallback((side) => {
    if (flippingRef.current) return;
    if (side === "right" && !canGoForward) return;
    if (side === "left" && !canGoBackward) return;

    flippingRef.current = true;
    const start = side === "right" ? -12 : 12;
    const target = side === "right" ? -180 : 180;
    setDrag({ side, angle: start, snapping: true, startX: null });
    snapTo(start, target, () => {
      if (side === "right") onForward();
      else onBackward();
      setDrag(null);
      flippingRef.current = false;
    });
  }, [canGoForward, canGoBackward, snapTo, onForward, onBackward]);

  useImperativeHandle(ref, () => ({
    flipForward: () => runFlip("right"),
    flipBackward: () => runFlip("left"),
  }), [runFlip]);

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    detachDragListeners();
  }, [detachDragListeners]);

  const finishDrag = useCallback((side, angle, startX, clientX) => {
    detachDragListeners();
    const moved = Math.abs(clientX - startX);

    if (moved < 8) {
      cancelAnimationFrame(rafRef.current);
      setDrag(null);
      runFlip(side);
      return;
    }

    const thresh = side === "right" ? -90 : 90;
    const complete = side === "right" ? angle <= thresh : angle >= thresh;
    const target = complete ? (side === "right" ? -180 : 180) : 0;
    setDrag((d) => (d ? { ...d, snapping: true } : null));
    cancelAnimationFrame(rafRef.current);
    snapTo(angle, target, () => {
      if (complete) {
        if (side === "right") onForward();
        else onBackward();
      }
      setDrag(null);
    });
  }, [detachDragListeners, snapTo, runFlip, onForward, onBackward]);

  const startDrag = useCallback((e, side) => {
    if (flippingRef.current) return;
    if (side === "right" && !canGoForward) return;
    if (side === "left" && !canGoBackward) return;
    if (e.button !== 0) return;

    e.preventDefault();
    e.stopPropagation();
    detachDragListeners();

    const startX = e.clientX;
    setDrag({ side, angle: 0, snapping: false, startX });

    const onMove = (ev) => {
      const angle = getAngleForSide(side, ev.clientX);
      setDrag((d) => (d ? { ...d, angle } : null));
    };

    const onUp = (ev) => {
      const angle = getAngleForSide(side, ev.clientX);
      finishDrag(side, angle, startX, ev.clientX);
    };

    const onCancel = () => {
      detachDragListeners();
      setDrag(null);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("blur", onCancel);
    dragListenersRef.current = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("blur", onCancel);
    };
  }, [canGoForward, canGoBackward, detachDragListeners, finishDrag, getAngleForSide]);

  const onBookMouseDown = (e) => {
    if (flippingRef.current || drag) return;
    const side = getCornerSide(e.clientX, e.clientY);
    if (side) startDrag(e, side);
  };

  const onTouchStart = (e) => {
    touchRef.current = { x: e.touches[0].clientX, time: Date.now() };
  };

  const onTouchEnd = (e) => {
    if (!touchRef.current) return;
    const dx   = e.changedTouches[0].clientX - touchRef.current.x;
    const dt   = Date.now() - touchRef.current.time;
    const fast = dt < 400;
    touchRef.current = null;
    if (dx < -50 && fast && canGoForward && !drag && !flippingRef.current) {
      runFlip("right");
    }
    if (dx > 50 && fast && canGoBackward && !drag && !flippingRef.current) {
      runFlip("left");
    }
  };

  const onMouseMove = (e) => {
    if (!bookRef.current || drag) return;
    const side = getCornerSide(e.clientX, e.clientY);
    setHoverSide(side);
    if (!side) {
      setCurl(0);
      return;
    }
    const rect = bookRef.current.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width;
    const yRel = (e.clientY - rect.top) / rect.height;
    const cornerDist = side === "right"
      ? Math.hypot(1 - xRel, 1 - yRel)
      : Math.hypot(xRel, 1 - yRel);
    setCurl(Math.max(0, Math.min(1, 1 - cornerDist * 2.2)));
  };

  const angle          = drag?.angle ?? 0;
  const isDraggingRight = drag?.side === "right";
  const isDraggingLeft  = drag?.side === "left";
  const isDragging      = !!drag;
  const absAngle       = Math.abs(angle);
  const shadowPeak     = 1 - Math.abs(absAngle - 90) / 90;
  const flipShadow     = `${shadowPeak * -14}px 0 ${shadowPeak * 40}px rgba(0,0,0,${shadowPeak * 0.65})`;

  const backFacePage  = isDraggingRight ? nextLeft : prevRight;
  const frontFacePage = isDraggingRight ? rightPage : leftPage;

  const surfaceClass = isDragging
    ? "realbook-dragging"
    : hoverSide === "right"
      ? "realbook-cursor-forward"
      : hoverSide === "left"
        ? "realbook-cursor-back"
        : "";

  return (
    <div
      className={surfaceClass}
      style={{ position: "relative", width: "100%", height: "100%", perspective: "2400px",
        transform: "rotateX(4deg)", transformStyle: "preserve-3d" }}
      onMouseMove={onMouseMove}
      onMouseDown={onBookMouseDown}
      onMouseLeave={() => { setHoverSide(null); setCurl(0); }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div style={{ position: "absolute", bottom: "-50px", left: "5%", right: "5%", height: "60px",
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, transparent 70%)",
        filter: "blur(22px)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "absolute", bottom: "-20px", left: "15%", right: "15%", height: "30px",
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.35) 0%, transparent 80%)",
        filter: "blur(10px)", pointerEvents: "none", zIndex: 0 }} />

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
          cursor: "default",
          userSelect: "none" }}
      >

        <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "4px 0 0 4px",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset -18px 0 40px rgba(0,0,0,0.45), -1px 1px 0 #ddd6cc, -2px 2px 0 #d0c8be, -3px 3px 0 #c4bcb2, -4px 4px 0 #b8b0a6" }}>
          <PageImg page={isDraggingLeft ? prevLeft : leftPage} />
          {/* Screenshot-deterrent watermark — invisible on screen */}
          <WatermarkOverlay username={artistUsername} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, transparent 80%, rgba(0,0,0,0.28) 100%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "180px", pointerEvents: "none" }} />
          {hoverSide === "left" && canGoBackward && !isDragging && (
            <div style={{ position: "absolute", bottom: 0, left: 0, width: `${curl * 58 + 14}px`, height: `${curl * 58 + 14}px`,
              background: `conic-gradient(from 135deg, transparent 70deg, rgba(195,182,162,${curl * 0.75}) 70deg)`,
              pointerEvents: "none", transition: "width 0.08s, height 0.08s" }} />
          )}
          {!isDragging && canGoBackward && (
            <div
              role="button"
              tabIndex={-1}
              aria-label="Turn page backward"
              className="realbook-corner-zone realbook-corner-zone--left"
            />
          )}
        </div>

        <div style={{
          width: "4px", flexShrink: 0,
          backgroundColor: "#111",
          zIndex: 5, position: "relative",
          boxShadow: "inset 0 0 4px rgba(0,0,0,0.9)",
        }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", transform: "translateX(-50%)", width: "1px",
            background: "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.1) 20%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.1) 80%, transparent 100%)" }} />
        </div>

        <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "0 4px 4px 0",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset 18px 0 40px rgba(0,0,0,0.45), 1px 1px 0 #ddd6cc, 2px 2px 0 #d0c8be, 3px 3px 0 #c4bcb2, 4px 4px 0 #b8b0a6" }}>
          <PageImg page={isDraggingRight ? nextRight : rightPage} />
          {/* Screenshot-deterrent watermark — invisible on screen */}
          <WatermarkOverlay username={artistUsername} />
          <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px", pointerEvents: "none" }} />

          {isPaywalled && !isDragging && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(4px)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: "0 3px 3px 0" }}>
              <Lock size={28} style={{ color: "rgba(255,255,255,0.4)", marginBottom: 12 }} />
              <p style={{ color: "rgba(255,255,255,0.75)", fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Content Locked</p>
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginBottom: 20, textAlign: "center", maxWidth: 130, lineHeight: 1.5 }}>Purchase to unlock all pages</p>
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onUnlock?.(); }}
                style={{ background: brand, color: "#fff", border: "none", borderRadius: 12, padding: "10px 18px",
                  fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  boxShadow: `0 6px 20px ${brand}50` }}>
                <DollarSign size={14} /> {formatCurrency(price)}
              </button>
            </div>
          )}

          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to left, transparent 85%, rgba(0,0,0,0.3) 100%)", pointerEvents: "none" }} />
          {hoverSide === "right" && canGoForward && !isDragging && !isPaywalled && (
            <div style={{ position: "absolute", bottom: 0, right: 0, width: `${curl * 58 + 14}px`, height: `${curl * 58 + 14}px`,
              background: `conic-gradient(from 315deg, transparent 70deg, rgba(200,190,170,${curl * 0.75}) 70deg)`,
              pointerEvents: "none", transition: "width 0.08s, height 0.08s" }} />
          )}

          {!isDragging && canGoForward && !isPaywalled && (
            <div
              role="button"
              tabIndex={-1}
              aria-label="Turn page forward"
              className="realbook-corner-zone realbook-corner-zone--right"
            />
          )}
        </div>

        {isDragging && (
          <div ref={flipRef}
            style={{
              position: "absolute", top: "7px", bottom: "7px",
              [isDraggingRight ? "left" : "right"]: "calc(50% + 2px)",
              width: "calc(50% - 12px)",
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
});

export default RealBook;
