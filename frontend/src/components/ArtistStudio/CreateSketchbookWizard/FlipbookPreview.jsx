import React, { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, BookOpen, Share2 } from "lucide-react";
import toast from "react-hot-toast";

// ── Textures ──────────────────────────────────────────────────────────────────
const GRAIN = "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// ── Format ratios ─────────────────────────────────────────────────────────────
const FORMAT_RATIO = { A4: 3 / 4, A5: 3 / 4, A3: 3 / 4, square: 1, landscape: 4 / 3 };

// ── Page image ────────────────────────────────────────────────────────────────
const PageImg = ({ page }) => {
  const paper = (
    <div style={{
      position: "absolute", inset: 0, backgroundColor: "#F6F3EE",
      backgroundImage: GRAIN, backgroundSize: "200px"
    }} />
  );
  if (!page) return <div style={{ position: "relative", width: "100%", height: "100%" }}>{paper}</div>;
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {paper}
      {page.preview && (
        <img src={page.preview} alt="" draggable={false}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            objectFit: "cover", mixBlendMode: "multiply"
          }} />
      )}
      {page._idx != null && (
        <div style={{
          position: "absolute", bottom: 6, width: "100%", textAlign: "center",
          fontFamily: "Georgia, serif", fontSize: 9, letterSpacing: "0.18em",
          color: "rgba(0,0,0,0.22)", userSelect: "none"
        }}>
          — {page._idx + 1} —
        </div>
      )}
    </div>
  );
};

// ── The Book — drag-to-flip + button-triggered smooth flip ────────────────────
const Book = ({ leftPage, rightPage, nextLeft, nextRight, prevLeft, prevRight,
  onForward, onBack, canForward, canBack, brand, width, height }) => {

  const PAD = 5;
  const SPINE = 4;

  const innerW = width - PAD * 2;
  const innerH = height - PAD * 2;
  const pageW = (innerW - SPINE) / 2;

  const bookRef = useRef(null);
  const rafRef = useRef(null);

  // drag = { side: "left"|"right", angle, snapping }
  const [drag, setDrag] = useState(null);
  const [hoverSide, setHoverSide] = useState(null);
  const [curl, setCurl] = useState(0);

  // ── Angle from cursor X ──────────────────────────────────────────────────
  const getAngle = useCallback((clientX) => {
    if (!bookRef.current) return 0;
    const rect = bookRef.current.getBoundingClientRect();
    const spineX = rect.left + rect.width * 0.5;
    if (drag?.side === "right") {
      const travel = rect.right - spineX;
      const progress = (rect.right - clientX) / travel;
      return Math.max(-180, Math.min(0, progress * -180));
    } else {
      const travel = spineX - rect.left;
      const progress = (clientX - rect.left) / travel;
      return Math.max(0, Math.min(180, progress * 180));
    }
  }, [drag?.side]);

  // ── Snap animation ──────────────────────────────────────────────────────
  const snapTo = useCallback((fromAngle, toAngle, cb) => {
    const start = performance.now();
    const dur = 340;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // easeInOutQuad — natural feel
      const cur = fromAngle + (toAngle - fromAngle) * eased;
      setDrag(d => d ? { ...d, angle: cur } : null);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
      else cb && cb();
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  // ── Mouse drag handlers ──────────────────────────────────────────────────
  useEffect(() => {
    if (!drag || drag.snapping) return;
    const onMove = (e) => {
      const angle = getAngle(e.clientX);
      setDrag(d => d ? { ...d, angle } : null);
    };
    const onUp = (e) => {
      const angle = getAngle(e.clientX);
      const thresh = drag.side === "right" ? -90 : 90;
      const complete = drag.side === "right" ? angle <= thresh : angle >= thresh;
      const target = complete ? (drag.side === "right" ? -180 : 180) : 0;
      setDrag(d => d ? { ...d, snapping: true } : null);
      cancelAnimationFrame(rafRef.current);
      snapTo(angle, target, () => {
        if (complete) { drag.side === "right" ? onForward() : onBack(); }
        setDrag(null);
      });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [drag, getAngle, snapTo, onForward, onBack]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // ── Start drag on mousedown ──────────────────────────────────────────────
  const startDrag = (e, side) => {
    if (side === "right" && !canForward) return;
    if (side === "left" && !canBack) return;
    e.preventDefault();
    setDrag({ side, angle: 0, snapping: false });
  };

  // ── Button-triggered programmatic flip (same snap feel as mouse release) ─
  const triggerFlip = useCallback((side) => {
    if (side === "right" && !canForward) return;
    if (side === "left" && !canBack) return;
    if (drag) return;
    const target = side === "right" ? -180 : 180;
    // Start from a slight pull from the corner (feels like grab)
    const startAngle = side === "right" ? -8 : 8;
    setDrag({ side, angle: startAngle, snapping: true });
    cancelAnimationFrame(rafRef.current);
    snapTo(startAngle, target, () => {
      side === "right" ? onForward() : onBack();
      setDrag(null);
    });
  }, [drag, canForward, canBack, snapTo, onForward, onBack]);

  // ── Hover curl ───────────────────────────────────────────────────────────
  const onMouseMove = (e) => {
    if (!bookRef.current || drag) return;
    const rect = bookRef.current.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width;
    const side = xRel < 0.5 ? "left" : "right";
    setHoverSide(side);
    const cornerDist = Math.abs(xRel - (side === "right" ? 1 : 0));
    setCurl(Math.max(0, Math.min(1, 1 - cornerDist * 3.5)));
  };

  // ── Derived flip visuals ─────────────────────────────────────────────────
  const angle = drag?.angle ?? 0;
  const isDragRight = drag?.side === "right";
  const isDragLeft = drag?.side === "left";
  const isDragging = !!drag;
  const absAngle = Math.abs(angle);
  const mid = 1 - Math.abs(absAngle - 90) / 90; // peaks at 90°
  const flipShadow = `${mid * -12}px 0 ${mid * 32}px rgba(0,0,0,${mid * 0.55})`;

  // Pages shown behind the flip element
  const backFacePage = isDragRight ? nextLeft : prevRight;
  const frontFacePage = isDragRight ? rightPage : leftPage;

  return (
    <div style={{ position: "relative", width, height }}
      onMouseMove={onMouseMove}
      onMouseLeave={() => { setHoverSide(null); setCurl(0); }}>

      {/* Under-shadow */}
      <div style={{
        position: "absolute", bottom: -44, left: "5%", right: "5%", height: 52,
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0.7) 0%, transparent 70%)",
        filter: "blur(18px)", pointerEvents: "none", zIndex: 0
      }} />

      {/* Hardcover frame */}
      <div ref={bookRef}
        style={{
          position: "relative", display: "flex", width: "100%", height: "100%",
          borderRadius: 8,
          backgroundColor: brand,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.16'/%3E%3C/svg%3E\")",
          boxShadow: "0 40px 90px rgba(0,0,0,0.85), 0 15px 35px rgba(0,0,0,0.6), inset 0 3px 3px rgba(255,255,255,0.2), inset 0 -2px 2px rgba(0,0,0,0.4)",
          padding: PAD,
          cursor: isDragging ? "grabbing" :
            (hoverSide === "right" && canForward) || (hoverSide === "left" && canBack) ? "grab" : "default",
          userSelect: "none",
        }}
        onMouseDown={(e) => {
          if (!bookRef.current) return;
          const rect = bookRef.current.getBoundingClientRect();
          const xRel = (e.clientX - rect.left) / rect.width;
          startDrag(e, xRel < 0.5 ? "left" : "right");
        }}>

        {/* ── Left page ──────────────────────────────────────────── */}
        <div style={{
          width: pageW, height: innerH, position: "relative",
          borderRadius: "4px 0 0 4px", overflow: "hidden",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset -10px 0 24px rgba(0,0,0,0.3), -1px 0 0 #ddd6cc",
        }}>
          {isDragLeft
            ? <PageImg page={prevLeft} />
            : <PageImg page={leftPage} />
          }
          {/* grain */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: GRAIN, backgroundSize: "200px", opacity: 0.05
          }} />
          {/* spine shadow */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "linear-gradient(to right, transparent 75%, rgba(0,0,0,0.20) 100%)"
          }} />
          {/* corner curl hint */}
          {hoverSide === "left" && canBack && !isDragging && (
            <div style={{
              position: "absolute", bottom: 0, right: 0,
              width: curl * 44 + 8, height: curl * 44 + 8,
              background: `conic-gradient(from 225deg, transparent 75deg, rgba(195,182,162,${curl * 0.6}) 75deg)`,
              pointerEvents: "none", transition: "width 0.1s, height 0.1s"
            }} />
          )}
        </div>

        {/* ── Spine ──────────────────────────────────────────────── */}
        <div style={{
          width: SPINE, height: innerH, flexShrink: 0, position: "relative", zIndex: 5,
          background: "linear-gradient(to right, rgba(0,0,0,0.90) 0%, rgba(25,25,25,0.55) 35%, rgba(55,55,55,0.15) 50%, rgba(25,25,25,0.55) 65%, rgba(0,0,0,0.90) 100%)",
          boxShadow: "inset 0 0 10px rgba(0,0,0,0.9)",
        }}>
          <div style={{
            position: "absolute", top: 0, bottom: 0, left: "50%",
            transform: "translateX(-50%)", width: 1,
            background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.07) 30%, rgba(255,255,255,0.04) 70%, transparent)"
          }} />
        </div>

        {/* ── Right page ─────────────────────────────────────────── */}
        <div style={{
          width: pageW, height: innerH, position: "relative",
          borderRadius: "0 4px 4px 0", overflow: "hidden",
          backgroundColor: "#fdf9f3",
          boxShadow: "inset 10px 0 24px rgba(0,0,0,0.3), 1px 0 0 #ddd6cc",
        }}>
          {isDragRight
            ? <PageImg page={nextRight} />
            : <PageImg page={rightPage} />
          }
          {/* grain */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: GRAIN, backgroundSize: "200px", opacity: 0.05
          }} />
          {/* spine shadow */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: "linear-gradient(to left, transparent 75%, rgba(0,0,0,0.18) 100%)"
          }} />
          {/* paywall-side corner curl */}
          {hoverSide === "right" && canForward && !isDragging && (
            <div style={{
              position: "absolute", bottom: 0, left: 0,
              width: curl * 40 + 8, height: curl * 40 + 8,
              background: `conic-gradient(from 315deg, transparent 75deg, rgba(200,188,168,${curl * 0.55}) 75deg)`,
              pointerEvents: "none", transition: "width 0.1s, height 0.1s"
            }} />
          )}
        </div>

        {/* ── Flipping page (inside hardcover = correct local coords) ────── */}
        {isDragging && (
          <div style={{
            position: "absolute",
            top: PAD,
            [isDragRight ? "left" : "right"]: PAD + pageW + SPINE,
            width: pageW,
            height: innerH,
            transformOrigin: isDragRight ? "left center" : "right center",
            transform: `perspective(${width * 2.6}px) rotateY(${angle}deg)`,
            transformStyle: "preserve-3d",
            zIndex: 20,
            pointerEvents: "none",
            boxShadow: isDragRight ? flipShadow : flipShadow.replace("-12px", "12px"),
          }}>
            {/* Front face */}
            <div style={{
              position: "absolute", inset: 0, overflow: "hidden",
              backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
              borderRadius: isDragRight ? "0 4px 4px 0" : "4px 0 0 4px",
              backgroundColor: "#fdf9f3"
            }}>
              <PageImg page={frontFacePage} />
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                backgroundImage: GRAIN, backgroundSize: "200px", opacity: 0.06
              }} />
              {/* fold shadow */}
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                background: `linear-gradient(${isDragRight ? "to left" : "to right"}, rgba(255,255,255,${mid * 0.08}) 0%, transparent 30%)`
              }} />
            </div>
            {/* Back face */}
            <div style={{
              position: "absolute", inset: 0, overflow: "hidden",
              backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
              transform: isDragRight ? "rotateY(180deg)" : "rotateY(-180deg)",
              borderRadius: isDragRight ? "4px 0 0 4px" : "0 4px 4px 0",
              backgroundColor: "#EDE9E0"
            }}>
              <PageImg page={backFacePage} />
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                backgroundImage: GRAIN, backgroundSize: "200px", opacity: 0.07
              }} />
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                background: `radial-gradient(ellipse at ${isDragRight ? "0%" : "100%"} 50%, rgba(0,0,0,${mid * 0.35}) 0%, transparent 65%)`
              }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main ─────────────────────────────────────────────────────────────────────
const FlipbookPreview = ({ pages, format = "A4", brand = "#6366F1", onClose }) => {
  const [spread, setSpread] = useState(0);
  const [dims, setDims] = useState({ width: 720, height: 504 });

  const ratio = FORMAT_RATIO[format] ?? (3 / 4);
  const pageCount = pages.length;
  const totalSpreads = Math.ceil(pageCount / 2) + 1;

  useEffect(() => {
    const calc = () => {
      const maxW = Math.min(window.innerWidth - 64, 820);
      const maxH = window.innerHeight - 220;
      const pw = Math.min(maxW / 2, maxH * ratio);
      setDims({ width: pw * 2, height: pw / ratio });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [ratio]);

  // Build pages for current spread + neighbours
  const tag = (page, idx) => page ? { ...page, _idx: idx } : null;

  const spreadPages = (s) => {
    if (s === 0) return { lp: null, rp: tag(pages[0], 0) };
    const li = s * 2 - 1, ri = s * 2;
    return { lp: tag(pages[li], li), rp: tag(pages[ri], ri) };
  };

  const { lp, rp } = spreadPages(spread);
  const prev = spread > 0 ? spreadPages(spread - 1) : { lp: null, rp: null };
  const next = spread < totalSpreads - 1 ? spreadPages(spread + 1) : { lp: null, rp: null };
  const canFwd = spread < totalSpreads - 1;
  const canBck = spread > 0;

  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight" && canFwd) setSpread(s => s + 1);
      if (e.key === "ArrowLeft" && canBck) setSpread(s => s - 1);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [canFwd, canBck, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: "radial-gradient(ellipse at center, #1c1208 0%, #060402 100%)", fontFamily: "Poppins, sans-serif" }}>

      {/* Lamp glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          width: 700, height: 320,
          background: "radial-gradient(ellipse at 50% 0%, rgba(255,190,70,0.08) 0%, transparent 70%)"
        }} />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${brand}22` }}>
            <BookOpen size={16} style={{ color: brand }} />
          </div>
          <div>
            <p className="text-white font-bold text-[13px] leading-tight">Flipbook Preview</p>
            <p className="text-white/30 text-[11px]">Spread {spread + 1} / {totalSpreads} · {pageCount} pages</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => toast("Share available after publishing", { icon: "🔗" })}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
            style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.13)"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.07)"}>
            <Share2 size={14} className="text-white/60" />
          </button>
          <button onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
            style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.13)"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.07)"}>
            <X size={16} className="text-white/60" />
          </button>
        </div>
      </div>

      {/* Book */}
      <div className="relative" style={{ marginTop: 8 }}>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 blur-3xl rounded-full"
          style={{ width: dims.width * 0.75, height: 22, backgroundColor: brand, opacity: 0.22 }} />

        <Book
          leftPage={lp} rightPage={rp}
          prevLeft={prev.lp} prevRight={prev.rp}
          nextLeft={next.lp} nextRight={next.rp}
          canForward={canFwd} canBack={canBck}
          onForward={() => setSpread(s => s + 1)}
          onBack={() => setSpread(s => s - 1)}
          brand={brand}
          width={dims.width}
          height={dims.height}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mt-10">
        {/* These buttons now trigger the same snap animation as releasing the mouse */}
        <button
          onClick={() => canBck && setSpread(s => s - 1)}
          disabled={!canBck}
          className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-25 transition-all"
          style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.06)" }}
          onMouseEnter={e => { if (canBck) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"; }}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}>
          <ChevronLeft size={18} className="text-white" />
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSpreads }).map((_, i) => (
            <button key={i} onClick={() => setSpread(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === spread ? 20 : 6, height: 6,
                backgroundColor: i === spread ? brand : "rgba(255,255,255,0.18)"
              }} />
          ))}
        </div>

        <button
          onClick={() => canFwd && setSpread(s => s + 1)}
          disabled={!canFwd}
          className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-25 transition-all"
          style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.06)" }}
          onMouseEnter={e => { if (canFwd) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"; }}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}>
          <ChevronRight size={18} className="text-white" />
        </button>
      </div>

      <p className="text-white/15 text-[10px] mt-3 tracking-wide">Drag pages · ← → keys · Esc to close</p>
    </div>
  );
};

export default FlipbookPreview;
