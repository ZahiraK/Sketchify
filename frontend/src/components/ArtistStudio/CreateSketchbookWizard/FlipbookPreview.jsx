import React, { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, BookOpen, Share2 } from "lucide-react";
import toast from "react-hot-toast";

// ── Aspect ratio per format ───────────────────────────────────────────────────
const FORMAT_RATIO = {
  A4:        3 / 4,
  A5:        3 / 4,
  A3:        3 / 4,
  square:    1 / 1,
  landscape: 4 / 3,
};

// ── Single page face ──────────────────────────────────────────────────────────
const PageFace = ({ page, index, total, brand, isBlank = false }) => {
  if (isBlank) {
    return (
      <div className="w-full h-full bg-[#F8F6F2] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 opacity-20">
          <BookOpen size={32} style={{ color: brand }} />
        </div>
      </div>
    );
  }

  if (!page) return <div className="w-full h-full bg-[#F8F6F2]" />;

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#F8F6F2]">
      {page.isPDF ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-red-50">
          <span className="text-4xl">📄</span>
          <span className="text-[12px] text-red-400 font-bold">PDF Page</span>
        </div>
      ) : (
        <img
          src={page.preview}
          alt={`Page ${index + 1}`}
          className="w-full h-full object-cover"
          draggable={false}
        />
      )}
      {/* Page number */}
      <div className="absolute bottom-2 right-3 text-[10px] font-bold text-black/30 select-none">
        {index + 1}
      </div>
    </div>
  );
};

// ── Book spread (two pages side by side) ─────────────────────────────────────
const BookSpread = ({ leftPage, rightPage, leftIdx, rightIdx, total, brand, width, height }) => {
  const pageW = width / 2;

  return (
    <div
      className="relative flex shadow-2xl"
      style={{
        width,
        height,
        borderRadius: "4px 4px 4px 4px",
      }}
    >
      {/* Left page */}
      <div
        className="relative overflow-hidden"
        style={{
          width: pageW,
          height,
          borderRadius: "4px 0 0 4px",
          borderRight: "1px solid rgba(0,0,0,0.12)",
          boxShadow: "inset -4px 0 8px rgba(0,0,0,0.08)",
        }}
      >
        <PageFace page={leftPage} index={leftIdx} total={total} brand={brand} isBlank={!leftPage} />
      </div>

      {/* Spine shadow */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none z-10"
        style={{
          left:       pageW - 6,
          width:      12,
          background: "linear-gradient(to right, rgba(0,0,0,0.10), rgba(0,0,0,0.04), rgba(0,0,0,0.10))",
        }}
      />

      {/* Right page */}
      <div
        className="relative overflow-hidden"
        style={{
          width:        pageW,
          height,
          borderRadius: "0 4px 4px 0",
          borderLeft:   "1px solid rgba(0,0,0,0.08)",
          boxShadow:    "inset 4px 0 8px rgba(0,0,0,0.05)",
        }}
      >
        <PageFace page={rightPage} index={rightIdx} total={total} brand={brand} isBlank={!rightPage} />
      </div>

      {/* Page curl hint on corners */}
      <div
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{
          width:      20,
          height:     20,
          background: "linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.07) 50%)",
          borderRadius: "0 0 4px 0",
        }}
      />
    </div>
  );
};

// ── Flip animation wrapper ────────────────────────────────────────────────────
const FlippingPage = ({ page, index, total, brand, width, height, direction, onDone }) => {
  const [frame, setFrame] = useState(0); // 0..100 animation %

  useEffect(() => {
    let raf;
    const start = performance.now();
    const DURATION = 380; // ms

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / DURATION, 1);
      // Ease in-out cubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setFrame(eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else onDone();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const pageW = width / 2;
  // Rotate from 0deg (flat right) → -180deg (flat left) for forward, reversed for back
  const rotateY = direction === "forward"
    ? -(frame * 180)
    : -(180 - frame * 180);

  return (
    <div
      className="absolute top-0 pointer-events-none z-30"
      style={{
        width:           pageW,
        height,
        left:            direction === "forward" ? pageW : 0,
        transformOrigin: direction === "forward" ? "left center" : "right center",
        transform:       `perspective(${width * 2}px) rotateY(${rotateY}deg)`,
        transformStyle:  "preserve-3d",
        backfaceVisibility: "hidden",
      }}
    >
      {/* Front face */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          backfaceVisibility: "hidden",
          boxShadow: `${direction === "forward" ? "-" : ""}8px 0 24px rgba(0,0,0,${0.3 * (1 - Math.abs(frame - 0.5) * 2)})`,
        }}
      >
        <PageFace page={page} index={index} total={total} brand={brand} />
      </div>

      {/* Back face */}
      <div
        className="absolute inset-0 overflow-hidden bg-[#F0EDE8]"
        style={{
          backfaceVisibility: "hidden",
          transform: "rotateY(180deg)",
        }}
      >
        <div className="w-full h-full flex items-center justify-center opacity-10">
          <BookOpen size={24} style={{ color: brand }} />
        </div>
      </div>
    </div>
  );
};

// ── Main FlipbookPreview ──────────────────────────────────────────────────────
const FlipbookPreview = ({ pages, format = "A4", brand = "#6366F1", onClose }) => {
  // spread index: 0 = cover spread (blank + page0), 1 = pages 1&2, etc.
  const [spread, setSpread]     = useState(0);
  const [flipping, setFlipping] = useState(null); // { direction, page, index }
  const containerRef            = useRef(null);
  const [dims, setDims]         = useState({ width: 700, height: 490 });

  const ratio     = FORMAT_RATIO[format] ?? (3 / 4);
  const pageCount = pages.length;
  // total spreads = cover spread + ceil((pageCount) / 2) + back cover
  const totalSpreads = Math.ceil(pageCount / 2) + 1;

  // Responsive sizing
  useEffect(() => {
    const calc = () => {
      const maxW = Math.min(window.innerWidth - 48, 780);
      const maxH = window.innerHeight - 180;
      const pageW = Math.min(maxW / 2, maxH * ratio);
      const h     = pageW / ratio;
      setDims({ width: pageW * 2, height: h });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [ratio]);

  // Which pages to show on current spread
  // spread 0 → blank | page[0]
  // spread 1 → page[1] | page[2]   (odd left, even right)
  // spread n → page[2n-1] | page[2n]
  const getPages = (s) => {
    if (s === 0) return { left: null, leftIdx: -1, right: pages[0], rightIdx: 0 };
    const li = s * 2 - 1;
    const ri = s * 2;
    return {
      left:     pages[li] ?? null,
      leftIdx:  li,
      right:    pages[ri] ?? null,
      rightIdx: ri,
    };
  };

  const goForward = useCallback(() => {
    if (spread >= totalSpreads - 1 || flipping) return;
    const { right, rightIdx } = getPages(spread);
    setFlipping({ direction: "forward", page: right, index: rightIdx });
    setTimeout(() => {
      setSpread((s) => s + 1);
      setFlipping(null);
    }, 390);
  }, [spread, totalSpreads, flipping, pages]);

  const goBack = useCallback(() => {
    if (spread <= 0 || flipping) return;
    const { left, leftIdx } = getPages(spread);
    setFlipping({ direction: "back", page: left, index: leftIdx });
    setTimeout(() => {
      setSpread((s) => s - 1);
      setFlipping(null);
    }, 390);
  }, [spread, flipping, pages]);

  // Keyboard nav
  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight") goForward();
      if (e.key === "ArrowLeft")  goBack();
      if (e.key === "Escape")     onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [goForward, goBack, onClose]);

  const { left, leftIdx, right, rightIdx } = getPages(spread);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{
        background: "radial-gradient(ellipse at center, #1a1a2e 0%, #0A0A0F 100%)",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${brand}30` }}>
            <BookOpen size={16} style={{ color: brand }} />
          </div>
          <div>
            <p className="text-white font-bold text-[14px] leading-tight">Flipbook Preview</p>
            <p className="text-white/40 text-[11px]">
              Spread {spread + 1} / {totalSpreads} · {pageCount} pages
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Share — only meaningful after publish */}
          <button
            onClick={() => toast("📎 Share link will be available after publishing.", { icon: "🔗", duration: 3000 })}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
            style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            title="Share flipbook"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
          >
            <Share2 size={15} className="text-white" />
          </button>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
            style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
          >
            <X size={16} className="text-white" />
          </button>
        </div>
      </div>

      {/* ── Book ─────────────────────────────────────────────────────────────── */}
      <div
        ref={containerRef}
        className="relative select-none"
        style={{ width: dims.width, height: dims.height, perspective: dims.width * 3 }}
      >
        {/* Shadow under book */}
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full blur-2xl opacity-50"
          style={{ width: dims.width * 0.8, height: 24, backgroundColor: brand }}
        />

        {/* Book spread */}
        <BookSpread
          leftPage={left}
          rightPage={right}
          leftIdx={leftIdx}
          rightIdx={rightIdx}
          total={pageCount}
          brand={brand}
          width={dims.width}
          height={dims.height}
        />

        {/* Flipping animation overlay */}
        {flipping && (
          <FlippingPage
            page={flipping.page}
            index={flipping.index}
            total={pageCount}
            brand={brand}
            width={dims.width}
            height={dims.height}
            direction={flipping.direction}
            onDone={() => {}}
          />
        )}

        {/* Click zones */}
        <div
          className="absolute top-0 left-0 h-full cursor-pointer z-20 flex items-center justify-start pl-3 group"
          style={{ width: dims.width / 2 }}
          onClick={goBack}
        >
          <div className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 bg-black/30 rounded-full flex items-center justify-center">
            <ChevronLeft size={16} className="text-white" />
          </div>
        </div>
        <div
          className="absolute top-0 right-0 h-full cursor-pointer z-20 flex items-center justify-end pr-3 group"
          style={{ width: dims.width / 2 }}
          onClick={goForward}
        >
          <div className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 bg-black/30 rounded-full flex items-center justify-center">
            <ChevronRight size={16} className="text-white" />
          </div>
        </div>
      </div>

      {/* ── Controls ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-5 mt-10">
        <button
          onClick={goBack}
          disabled={spread === 0}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all disabled:opacity-30"
          style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          onMouseEnter={(e) => { if (spread > 0) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"; }}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
        >
          <ChevronLeft size={20} className="text-white" />
        </button>

        {/* Dot dots */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSpreads }).map((_, i) => (
            <button
              key={i}
              onClick={() => setSpread(i)}
              className="rounded-full transition-all"
              style={{
                width:           i === spread ? 20 : 6,
                height:          6,
                backgroundColor: i === spread ? brand : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>

        <button
          onClick={goForward}
          disabled={spread >= totalSpreads - 1}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all disabled:opacity-30"
          style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          onMouseEnter={(e) => { if (spread < totalSpreads - 1) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.16)"; }}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
        >
          <ChevronRight size={20} className="text-white" />
        </button>
      </div>

      {/* Keyboard hint */}
      <p className="text-white/20 text-[11px] mt-4 font-medium">
        Use ← → arrow keys to flip · Esc to close
      </p>
    </div>
  );
};

export default FlipbookPreview;
