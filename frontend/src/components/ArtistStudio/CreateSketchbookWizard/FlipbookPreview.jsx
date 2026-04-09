import React, { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, BookOpen, Share2 } from "lucide-react";
import toast from "react-hot-toast";

import RealBook from "../../Shared/RealBook";

// ── Format ratios ─────────────────────────────────────────────────────────────
const FORMAT_RATIO = { A4: 3 / 4, A5: 3 / 4, A3: 3 / 4, square: 1, landscape: 4 / 3 };

// ── Main ─────────────────────────────────────────────────────────────────────
const FlipbookPreview = ({ pages, format = "A4", brand = "#6366F1", onClose }) => {
  const [spread, setSpread] = useState(0);
  const [dims, setDims] = useState({ width: 720, height: 504 });
  const bookRef = useRef(null);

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
      if (e.key === "ArrowRight" && canFwd) bookRef.current?.flipForward();
      if (e.key === "ArrowLeft" && canBck)  bookRef.current?.flipBackward();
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

        <div style={{ width: dims.width, height: dims.height, position: "relative" }}>
          <RealBook
            ref={bookRef}
            leftPage={lp} rightPage={rp}
            prevLeft={prev.lp} prevRight={prev.rp}
            nextLeft={next.lp} nextRight={next.rp}
            canGoForward={canFwd} canGoBackward={canBck}
            onForward={() => setSpread(s => s + 1)}
            onBackward={() => setSpread(s => s - 1)}
            brand={brand}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mt-10">
        {/* These buttons now trigger the same snap animation as releasing the mouse */}
        <button
          onClick={() => canBck && bookRef.current?.flipBackward()}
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
          onClick={() => canFwd && bookRef.current?.flipForward()}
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
