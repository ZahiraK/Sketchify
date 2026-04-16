import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X, RotateCcw, RotateCw, Crop, Scissors,
  Sun, Contrast, Undo2, Redo2, Check, RefreshCcw,
} from "lucide-react";

// ── Helpers ───────────────────────────────────────────────────────────────────
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const TOOLS = [
  { id: "rotate",     label: "Rotate",     Icon: RotateCw    },
  { id: "crop",       label: "Crop",       Icon: Crop        },
  { id: "split",      label: "Split",      Icon: Scissors    },
  { id: "adjust",     label: "Adjust",     Icon: Sun         },
];

const DEFAULT_STATE = {
  rotation: 0,         // degrees
  crop: { x: 0, y: 0, w: 100, h: 100 }, // % of image
  splitMode: false,
  splitDir: "vertical", // vertical | horizontal
  splitPos: 50,         // % position of split line
  brightness: 100,      // 0–200 (100 = normal)
  contrast: 100,        // 0–200
};

// Apply CSS filter string from state
const getFilter = (s) =>
  `brightness(${s.brightness}%) contrast(${s.contrast}%)`;

// ── Crop handle ───────────────────────────────────────────────────────────────
const HANDLE_SIZE = 10;
const HANDLES = [
  { id: "nw", cx: "x",   cy: "y"   },
  { id: "n",  cx: "cx",  cy: "y"   },
  { id: "ne", cx: "x2",  cy: "y"   },
  { id: "e",  cx: "x2",  cy: "cy"  },
  { id: "se", cx: "x2",  cy: "y2"  },
  { id: "s",  cx: "cx",  cy: "y2"  },
  { id: "sw", cx: "x",   cy: "y2"  },
  { id: "w",  cx: "x",   cy: "cy"  },
];

const cropCursors = { nw:"nw-resize",n:"n-resize",ne:"ne-resize",e:"e-resize",
  se:"se-resize",s:"s-resize",sw:"sw-resize",w:"w-resize" };

// ── Main Component ────────────────────────────────────────────────────────────
const ImageEditorModal = ({ page, brand = "#6366F1", onConfirm, onClose }) => {
  const [tool, setTool]   = useState("rotate");
  const [history, setHistory] = useState([DEFAULT_STATE]);
  const [histIdx, setHistIdx] = useState(0);
  const [applying, setApplying] = useState(false);

  // Split result preview before confirm
  const [splitPreview, setSplitPreview] = useState(null);

  const previewRef = useRef(null);
  const cropRef    = useRef(null);
  const dragRef    = useRef(null);

  // Fallback to the last available state if histIdx somehow gets out of bounds
  const state = history[histIdx] || history[history.length - 1];
  const pushState = useCallback((patch) => {
    const next = { ...state, ...patch };
    setHistory((h) => [...h.slice(0, histIdx + 1), next]);
    setHistIdx((i) => i + 1);
  }, [state, histIdx]);

  const undo = () => histIdx > 0 && setHistIdx((i) => i - 1);
  const redo = () => histIdx < history.length - 1 && setHistIdx((i) => i + 1);
  const reset = () => { setHistory([DEFAULT_STATE]); setHistIdx(0); setSplitPreview(null); };

  // ── Crop drag logic ───────────────────────────────────────────────────────
  const startCropDrag = (e, handleId) => {
    e.preventDefault();
    e.stopPropagation();
    const el = cropRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startCrop = { ...state.crop };

    dragRef.current = { handle: handleId, rect, startX, startY, startCrop };

    const onMove = (ev) => {
      const { handle, rect, startX, startY, startCrop } = dragRef.current;
      const dx = ((ev.clientX - startX) / rect.width)  * 100;
      const dy = ((ev.clientY - startY) / rect.height) * 100;
      const rad = (-state.rotation * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      // Unrotate the delta
      const unrotDx = dx * cos - dy * sin;
      const unrotDy = dx * sin + dy * cos;

      let { x, y, w, h } = startCrop;

      if (handle.includes("w")) { const nx = clamp(x + unrotDx, 0, x + w - 5); w = w - (nx - x); x = nx; }
      if (handle.includes("e")) { w = clamp(w + unrotDx, 5, 100 - x); }
      if (handle.includes("n")) { const ny = clamp(y + unrotDy, 0, y + h - 5); h = h - (ny - y); y = ny; }
      if (handle.includes("s")) { h = clamp(h + unrotDy, 5, 100 - y); }
      // Move whole box if no edge
      if (handle === "move") {
        x = clamp(x + unrotDx, 0, 100 - w);
        y = clamp(y + unrotDy, 0, 100 - h);
      }
      
      // Update history in-place so we don't create hundreds of undo steps
      setHistory(prevHistory => {
        const newArr = [...prevHistory];
        newArr[histIdx] = { ...newArr[histIdx], crop: { x, y, w, h } };
        return newArr;
      });
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // ── Apply edits to canvas → Blob ─────────────────────────────────────────
  const applyEdits = useCallback(async () => {
    setApplying(true);
    try {
      // 1. Sanitize local absolute URLs to use the Vite proxy path
      // This routes requests to localhost:5173/storage instead of 8000,
      // completely bypassing the Strict CORS block that tainted the canvas!
      // 1. Sanitize URLs to use the Vite proxy path or blob path
      let safeUrl = page.preview || (page.display) || (page.image_url_original);
      if (typeof safeUrl === "string" && safeUrl.includes("/storage/")) {
        // Strip the entire domain to force it through Vite's local /storage proxy
        // This is necessary because drawing an cross-origin image to canvas taints the canvas context.
        safeUrl = safeUrl.substring(safeUrl.indexOf("/storage/"));
      }
      
      const img = new Image();
      if (typeof safeUrl === "string" && !safeUrl.startsWith("blob:") && !safeUrl.startsWith("data:")) {
        img.crossOrigin = "anonymous"; // essential for extracting pixels from proxied images
      }
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = () => rej(new Error("Failed to load image. If on local dev, ensure CORS allows image proxying. URL: " + safeUrl));
        img.src = safeUrl;
      });

      if (state.splitMode) {
        // Split into two separate blobs
        const blobA = await renderPage(img, state, "A");
        const blobB = await renderPage(img, state, "B");
        const urlA = URL.createObjectURL(blobA);
        const urlB = URL.createObjectURL(blobB);
        onConfirm({ type: "split", pages: [
          { ...page, file: new File([blobA], `${page.id}_a.jpg`, { type: "image/jpeg" }), preview: urlA },
          { ...page, id: `${page.id}_b`, file: new File([blobB], `${page.id}_b.jpg`, { type: "image/jpeg" }), preview: urlB },
        ]});
      } else {
        const blob = await renderPage(img, state, "single");
        const url = URL.createObjectURL(blob);
        onConfirm({ type: "single", page: {
          ...page,
          file: new File([blob], page.file?.name || `${page.id}.jpg`, { type: "image/jpeg" }),
          preview: url,
        }});
      }
    } catch (e) {
      console.error("Editor apply failed:", e);
      alert("Failed to apply edits: " + e.message);
    } finally {
      setApplying(false);
    }
  }, [page, state, onConfirm]);

  return (
    <div
      className="fixed inset-0 z-[60] flex"
      style={{ background: "rgba(5,5,10,0.95)", fontFamily: "Poppins, sans-serif" }}
    >
      {/* ── Left: Preview ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-5 py-3 border-b"
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center gap-3">
            <p className="text-white font-bold text-[15px]">Image Editor</p>
            <span className="text-white/30 text-[12px] truncate max-w-[160px]">
              {page.file?.name || `Page ${page.order + 1}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              disabled={histIdx === 0}
              title="Undo"
              className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30 text-white/60 hover:text-white hover:bg-white/8 transition-all"
            >
              <Undo2 size={14} />
            </button>
            <button
              onClick={redo}
              disabled={histIdx >= history.length - 1}
              title="Redo"
              className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30 text-white/60 hover:text-white hover:bg-white/8 transition-all"
            >
              <Redo2 size={14} />
            </button>
            <button
              onClick={reset}
              title="Reset all"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-orange-400 hover:bg-white/8 transition-all"
            >
              <RefreshCcw size={13} />
            </button>
            <div className="w-px h-5 bg-white/10 mx-1" />
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/8 transition-all"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Canvas area */}
        <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
          <div
            ref={previewRef}
            className="relative select-none"
            style={{ maxWidth: "min(70vw, 600px)", maxHeight: "70vh" }}
          >
            {/* Clip frame — image must not exceed this boundary when rotated */}
            <div style={{
              overflow: "hidden",
              display: "inline-block",
              lineHeight: 0,
              borderRadius: 4,
              // Slight outline so the cadre is visible
              boxShadow: tool === "rotate" ? `0 0 0 2px ${brand}66, 0 0 0 4px ${brand}22` : undefined,
            }}>
              {/* Image */}
              <div
                style={{
                  transform: `rotate(${state.rotation}deg)`,
                  transformOrigin: "center",
                  filter: getFilter(state),
                  transition: "transform 0.2s, filter 0.2s",
                  display: "inline-block",
                  lineHeight: 0,
                  // Scale the rotated image so it always fits inside the cadre.
                  // At 45° a square needs to shrink to 1/√2 ≈ 0.707.
                  // Formula: 1 / (|cos θ| + |sin θ|) keeps any rectangle inside its original bounding box.
                  ...(tool === "rotate" && (() => {
                    const rad = (Math.abs(state.rotation % 180)) * Math.PI / 180;
                    const fit = Math.cos(rad) + Math.sin(rad); // always ≥ 1
                    return { transform: `rotate(${state.rotation}deg) scale(${1 / fit})` };
                  })()),
                }}
              >
                <img
                  src={page.preview}
                  alt=""
                  draggable={false}
                  style={{ maxWidth: "min(70vw, 600px)", maxHeight: "70vh", display: "block" }}
                />

              {/* Crop overlay */}
              {tool === "crop" && (
                <div
                  ref={cropRef}
                  className="absolute inset-0"
                  style={{ cursor: "crosshair" }}
                >
                  {/* Dark mask */}
                  <div className="absolute inset-0 bg-black/55 pointer-events-none" />

                  {/* Crop box */}
                  <div
                    className="absolute border-2 border-white"
                    style={{
                      left:   `${state.crop.x}%`,
                      top:    `${state.crop.y}%`,
                      width:  `${state.crop.w}%`,
                      height: `${state.crop.h}%`,
                      cursor: "move",
                      boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)",
                    }}
                    onMouseDown={(e) => startCropDrag(e, "move")}
                  >
                    {/* Grid lines */}
                    <div className="absolute inset-0 pointer-events-none" style={{
                      backgroundImage: "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
                      backgroundSize: "33.33% 33.33%",
                    }} />

                    {/* Handles */}
                    {HANDLES.map((h) => {
                      const cx = h.cx === "x" ? 0 : h.cx === "cx" ? 50 : 100;
                      const cy = h.cy === "y" ? 0 : h.cy === "cy" ? 50 : 100;
                      return (
                        <div
                          key={h.id}
                          className="absolute bg-white rounded-sm shadow-md"
                          style={{
                            width: HANDLE_SIZE, height: HANDLE_SIZE,
                            left:  `calc(${cx}% - ${HANDLE_SIZE / 2}px)`,
                            top:   `calc(${cy}% - ${HANDLE_SIZE / 2}px)`,
                            cursor: cropCursors[h.id],
                            border: `2px solid ${brand}`,
                          }}
                          onMouseDown={(e) => startCropDrag(e, h.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Split overlay */}
              {tool === "split" && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Split line */}
                  <div
                    className="absolute pointer-events-auto"
                    style={
                      state.splitDir === "vertical"
                        ? { left: `${state.splitPos}%`, top: 0, bottom: 0, width: 4,
                            background: brand, cursor: "col-resize",
                            transform: "translateX(-2px)", zIndex: 10 }
                        : { top: `${state.splitPos}%`, left: 0, right: 0, height: 4,
                            background: brand, cursor: "row-resize",
                            transform: "translateY(-2px)", zIndex: 10 }
                    }
                    onMouseDown={(e) => {
                      e.preventDefault();
                      const el = previewRef.current?.querySelector("img");
                      if (!el) return;
                      const rect = el.getBoundingClientRect();
                      const onMove = (ev) => {
                        const pos = state.splitDir === "vertical"
                          ? clamp(((ev.clientX - rect.left) / rect.width) * 100, 5, 95)
                          : clamp(((ev.clientY - rect.top) / rect.height) * 100, 5, 95);
                          
                        // Update in-place to avoid history array bounds mismatch on rapid mouse moves
                        setHistory(prevHistory => {
                          const newArr = [...prevHistory];
                          const safeIdx = histIdx < newArr.length ? histIdx : newArr.length - 1;
                          newArr[safeIdx] = { ...newArr[safeIdx], splitPos: pos };
                          return newArr;
                        });
                      };
                      const onUp = () => {
                        window.removeEventListener("mousemove", onMove);
                        window.removeEventListener("mouseup", onUp);
                      };
                      window.addEventListener("mousemove", onMove);
                      window.addEventListener("mouseup", onUp);
                    }}
                  />
                  {/* Labels */}
                  <div
                    className="absolute text-[10px] font-bold text-white/60 pointer-events-none"
                    style={state.splitDir === "vertical"
                      ? { left: `${state.splitPos / 2}%`, top: "50%", transform: "translate(-50%,-50%)" }
                      : { top: `${state.splitPos / 2}%`, left: "50%", transform: "translate(-50%,-50%)" }
                    }
                  >
                    Page A
                  </div>
                  <div
                    className="absolute text-[10px] font-bold text-white/60 pointer-events-none"
                    style={state.splitDir === "vertical"
                      ? { left: `${(100 + state.splitPos) / 2}%`, top: "50%", transform: "translate(-50%,-50%)" }
                      : { top: `${(100 + state.splitPos) / 2}%`, left: "50%", transform: "translate(-50%,-50%)" }
                    }
                  >
                    Page B
                  </div>
                </div>
              )}
            </div>  {/* end rotated image + overlays */}
            </div>  {/* end clip frame */}
          </div>    {/* end previewRef */}
        </div>      {/* end canvas area */}

        {/* Bottom action bar */}
        <div
          className="flex items-center justify-between px-6 py-4 border-t"
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          <p className="text-white/25 text-[11px]">
            {state.splitMode
              ? "Drag the split line to set the split position"
              : histIdx > 0
              ? `${histIdx} change${histIdx !== 1 ? "s" : ""} made`
              : "No changes yet"}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-white/50 font-semibold text-[13px] hover:text-white hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applyEdits}
              disabled={applying}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all disabled:opacity-60"
              style={{ backgroundColor: brand, boxShadow: `0 4px 16px ${brand}50` }}
            >
              {applying ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Check size={14} />
              )}
              {state.splitMode ? "Split into 2 Pages" : "Apply Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Right: Tools panel ───────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 flex flex-col border-l"
        style={{ width: 280, borderColor: "rgba(255,255,255,0.07)", background: "#0F0F14" }}
      >
        {/* Tool tabs */}
        <div className="p-3 grid grid-cols-4 gap-1">
          {TOOLS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTool(id)}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all"
              style={{
                backgroundColor: tool === id ? `${brand}20` : "transparent",
                color: tool === id ? brand : "rgba(255,255,255,0.35)",
                border: `1.5px solid ${tool === id ? brand : "transparent"}`,
              }}
            >
              <Icon size={16} />
              <span className="text-[9px] font-bold">{label}</span>
            </button>
          ))}
        </div>

        <div
          className="border-t flex-1 overflow-y-auto p-4 flex flex-col gap-5"
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          {/* ── Rotate ─────────────────────────────────────────────────────── */}
          {tool === "rotate" && (
            <>
              <div>
                <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-3">
                  Rotate
                </p>
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => pushState({ rotation: state.rotation - 90 })}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/25 transition-all text-[12px] font-semibold"
                  >
                    <RotateCcw size={14} /> 90° Left
                  </button>
                  <button
                    onClick={() => pushState({ rotation: state.rotation + 90 })}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/25 transition-all text-[12px] font-semibold"
                  >
                    <RotateCw size={14} /> 90° Right
                  </button>
                </div>
                <p className="text-[11px] text-white/30 mb-2">
                  Fine rotation: <span className="text-white/60 font-semibold">{state.rotation}°</span>
                </p>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={state.rotation}
                  onChange={(e) => pushState({ rotation: Number(e.target.value) })}
                  className="w-full accent-[var(--brand)]"
                  style={{ accentColor: brand }}
                />
                <div className="flex justify-between text-[10px] text-white/20 mt-1">
                  <span>-180°</span><span>0°</span><span>+180°</span>
                </div>
              </div>
              <button
                onClick={() => pushState({ rotation: 0 })}
                className="w-full py-2 rounded-lg text-[12px] font-semibold text-white/30 hover:text-white/60 border border-white/8 hover:border-white/20 transition-all"
              >
                Reset Rotation
              </button>
            </>
          )}

          {/* ── Crop ───────────────────────────────────────────────────────── */}
          {tool === "crop" && (
            <>
              <div>
                <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-3">
                  Crop Box
                </p>
                <p className="text-[12px] text-white/40 leading-relaxed mb-3">
                  Drag the handles on the image to set the crop area.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-white/50">
                  {[
                    ["Left",   `${Math.round(state.crop.x)}%`],
                    ["Top",    `${Math.round(state.crop.y)}%`],
                    ["Width",  `${Math.round(state.crop.w)}%`],
                    ["Height", `${Math.round(state.crop.h)}%`],
                  ].map(([label, val]) => (
                    <div key={label} className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-white/25 text-[9px] uppercase tracking-wide">{label}</p>
                      <p className="text-white/70 font-bold text-[13px]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Quick crop presets */}
              <div>
                <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-2">
                  Presets
                </p>
                {[
                  ["Full image", { x: 0, y: 0, w: 100, h: 100 }],
                  ["Center 80%", { x: 10, y: 10, w: 80, h: 80 }],
                  ["Top half",   { x: 0, y: 0, w: 100, h: 50 }],
                  ["Bottom half",{ x: 0, y: 50, w: 100, h: 50 }],
                ].map(([label, crop]) => (
                  <button
                    key={label}
                    onClick={() => pushState({ crop })}
                    className="w-full text-left py-2 px-3 rounded-lg text-[12px] text-white/50 hover:text-white hover:bg-white/5 transition-all mb-1"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ── Split ──────────────────────────────────────────────────────── */}
          {tool === "split" && (
            <>
              <div>
                <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-3">
                  Split Direction
                </p>
                <div className="flex gap-2 mb-4">
                  {["vertical", "horizontal"].map((dir) => (
                    <button
                      key={dir}
                      onClick={() => pushState({ splitDir: dir, splitMode: true })}
                      className="flex-1 py-3 rounded-xl border text-[12px] font-semibold capitalize transition-all"
                      style={{
                        borderColor: state.splitDir === dir && state.splitMode ? brand : "rgba(255,255,255,0.1)",
                        color: state.splitDir === dir && state.splitMode ? brand : "rgba(255,255,255,0.4)",
                        backgroundColor: state.splitDir === dir && state.splitMode ? `${brand}15` : "transparent",
                      }}
                    >
                      {dir === "vertical" ? "Left | Right" : "Top ─ Bottom"}
                    </button>
                  ))}
                </div>
                {state.splitMode && (
                  <>
                    <p className="text-[11px] text-white/30 mb-2">
                      Split at: <span className="text-white/60 font-semibold">{Math.round(state.splitPos)}%</span>
                    </p>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={state.splitPos}
                      onChange={(e) => pushState({ splitPos: Number(e.target.value) })}
                      className="w-full"
                      style={{ accentColor: brand }}
                    />
                    <div className="flex justify-between text-[10px] text-white/20 mt-1">
                      <span>5%</span><span>50%</span><span>95%</span>
                    </div>
                    <div
                      className="mt-4 p-3 rounded-xl border text-[12px] text-white/50 leading-relaxed"
                      style={{ borderColor: `${brand}30`, backgroundColor: `${brand}08` }}
                    >
                      This will create <span className="text-white/80 font-bold">2 separate pages</span> from this image at the {Math.round(state.splitPos)}% mark.
                    </div>
                  </>
                )}
                {!state.splitMode && (
                  <p className="text-[12px] text-white/30">
                    Select a direction above to enable split mode.
                  </p>
                )}
              </div>
            </>
          )}

          {/* ── Adjust ─────────────────────────────────────────────────────── */}
          {tool === "adjust" && (
            <>
              {[
                { key: "brightness", label: "Brightness", Icon: Sun,      min: 20,  max: 200, unit: "%" },
                { key: "contrast",   label: "Contrast",   Icon: Contrast, min: 50,  max: 200, unit: "%" },
              ].map(({ key, label, Icon, min, max, unit }) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-white/50">
                      <Icon size={13} />
                      <p className="text-[11px] font-bold uppercase tracking-widest">{label}</p>
                    </div>
                    <span className="text-[12px] font-bold text-white/60">{state[key]}{unit}</span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={state[key]}
                    onChange={(e) => pushState({ [key]: Number(e.target.value) })}
                    className="w-full"
                    style={{ accentColor: brand }}
                  />
                  <div className="flex justify-between text-[10px] text-white/20 mt-1">
                    <span>{min}{unit}</span><span>Normal</span><span>{max}{unit}</span>
                  </div>
                </div>
              ))}
              <button
                onClick={() => pushState({ brightness: 100, contrast: 100 })}
                className="w-full py-2 rounded-lg text-[12px] font-semibold text-white/30 hover:text-white/60 border border-white/8 hover:border-white/20 transition-all"
              >
                Reset Adjustments
              </button>
            </>
          )}
        </div>

        {/* History indicator */}
        <div
          className="px-4 py-3 border-t flex items-center justify-between"
          style={{ borderColor: "rgba(255,255,255,0.07)" }}
        >
          <span className="text-[10px] text-white/20 font-medium">History</span>
          <div className="flex items-center gap-1">
            {history.slice(0, 12).map((_, i) => (
              <div
                key={i}
                onClick={() => setHistIdx(i)}
                className="w-1.5 h-1.5 rounded-full cursor-pointer transition-all"
                style={{
                  backgroundColor: i === histIdx
                    ? brand
                    : i < histIdx
                    ? "rgba(255,255,255,0.35)"
                    : "rgba(255,255,255,0.1)",
                }}
              />
            ))}
            {history.length > 12 && (
              <span className="text-[9px] text-white/20 ml-1">+{history.length - 12}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Canvas rendering helper ───────────────────────────────────────────────────
async function renderPage(img, state, part) {
  // First, render the completely cropped and rotated image to a full canvas
  const fullCanvas = document.createElement("canvas");
  const fctx = fullCanvas.getContext("2d");

  let srcX = (state.crop.x / 100) * img.naturalWidth;
  let srcY = (state.crop.y / 100) * img.naturalHeight;
  let srcW = (state.crop.w / 100) * img.naturalWidth;
  let srcH = (state.crop.h / 100) * img.naturalHeight;

  const rad = (state.rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const outW = Math.round(srcW * cos + srcH * sin);
  const outH = Math.round(srcW * sin + srcH * cos);

  fullCanvas.width  = outW;
  fullCanvas.height = outH;

  fctx.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;
  fctx.translate(outW / 2, outH / 2);
  fctx.rotate(rad);
  fctx.drawImage(img, srcX, srcY, srcW, srcH, -srcW / 2, -srcH / 2, srcW, srcH);

  // If this is a single page, just return the full canvas blob
  if (!state.splitMode || part === "single") {
    return new Promise((res) => fullCanvas.toBlob(res, "image/jpeg", 0.92));
  }

  // Otherwise, split the visual canvas!
  const splitCanvas = document.createElement("canvas");
  const sctx = splitCanvas.getContext("2d");

  let cX = 0, cY = 0, cW = outW, cH = outH;

  if (state.splitDir === "vertical") {
    // Vertical slice: "Left | Right"
    const splitPx = Math.round((state.splitPos / 100) * outW);
    if (part === "A") { cW = splitPx; }
    else              { cX = splitPx; cW = outW - splitPx; }
  } else {
    // Horizontal slice: "Top - Bottom"
    const splitPx = Math.round((state.splitPos / 100) * outH);
    if (part === "A") { cH = splitPx; }
    else              { cY = splitPx; cH = outH - splitPx; }
  }

  splitCanvas.width = cW;
  splitCanvas.height = cH;
  sctx.drawImage(fullCanvas, cX, cY, cW, cH, 0, 0, cW, cH);

  return new Promise((res) => splitCanvas.toBlob(res, "image/jpeg", 0.92));
}

export default ImageEditorModal;
