
import React, { useState, useRef, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { X, Upload, FileText, CheckCircle2, Loader2, BookOpen, ChevronRight, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

// Point pdfjs to its own worker (vite handles the URL)
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const SCALE = 1.8; // render resolution — higher = better quality, slower

// Convert a canvas to a PNG Blob
const canvasToBlob = (canvas) =>
  new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.92));

// ── Component ────────────────────────────────────────────────────────────────
const PdfImportModal = ({ brand = "#6366F1", sketchbooks = [], onClose, onImported }) => {
  const fileRef = useRef(null);
  const navigate = useNavigate();

  const [step, setStep] = useState("pick"); // pick | preview | importing | done
  const [pdfFile, setPdfFile]         = useState(null);
  const [previews, setPreviews]       = useState([]); // Array<{ canvas, dataUrl }>
  const [targetId, setTargetId]       = useState(sketchbooks[0]?.id ?? null);
  const [progress, setProgress]       = useState({ done: 0, total: 0 });
  const [canvases, setCanvases]       = useState([]); // keep canvases for upload

  // ── Step 1: load PDF and render previews ──────────────────────────────────
  const handleFile = useCallback(async (file) => {
    if (!file || file.type !== "application/pdf") {
      toast.error("Please select a PDF file");
      return;
    }
    setPdfFile(file);
    setStep("loading");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pageCount = pdf.numPages;
      const newPreviews = [];
      const newCanvases = [];

      for (let i = 1; i <= pageCount; i++) {
        const page      = await pdf.getPage(i);
        const viewport  = page.getViewport({ scale: SCALE });
        const canvas    = document.createElement("canvas");
        const ctx       = canvas.getContext("2d");
        canvas.width    = viewport.width;
        canvas.height   = viewport.height;
        await page.render({ canvasContext: ctx, viewport }).promise;
        newPreviews.push({ dataUrl: canvas.toDataURL("image/png"), num: i });
        newCanvases.push(canvas);
      }

      setPreviews(newPreviews);
      setCanvases(newCanvases);
      setStep("preview");
    } catch (err) {
      console.error(err);
      toast.error("Failed to read PDF. Make sure it's not password-protected.");
      setStep("pick");
    }
  }, []);

  // ── Step 2: upload pages ──────────────────────────────────────────────────
  const handleImport = async () => {
    if (!targetId) { toast.error("Choose a sketchbook first"); return; }
    setStep("importing");
    setProgress({ done: 0, total: canvases.length });

    let failed = 0;
    for (let i = 0; i < canvases.length; i++) {
      try {
        const blob = await canvasToBlob(canvases[i]);
        const fd   = new FormData();
        fd.append("image",       blob,  `page-${i + 1}.png`);
        fd.append("order_index", i);
        await axiosInstance.post(
          `/artist/sketchbooks/${targetId}/pages`, fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      } catch {
        failed++;
      }
      setProgress({ done: i + 1, total: canvases.length });
    }

    if (failed > 0) toast.error(`${failed} page(s) failed to upload`);
    else            toast.success(`${canvases.length} pages imported!`);
    setStep("done");
    if (onImported) onImported(targetId);
  };

  const targetBook = sketchbooks.find((s) => s.id === targetId);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden" style={{ maxHeight: "90vh" }}>

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${brand}15` }}
            >
              <FileText size={18} style={{ color: brand }} />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">Import PDF</h2>
              <p className="text-[11px] text-[#8895A6]">Each page becomes a sketchbook page</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:bg-gray-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAFAFA]">

          {/* ── PICK ── */}
          {(step === "pick" || step === "loading") && (
            <div
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-gray-200 rounded-2xl py-14 cursor-pointer hover:border-gray-300 transition-colors bg-white"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
            >
              {step === "loading" ? (
                <Loader2 size={34} className="animate-spin" style={{ color: brand }} />
              ) : (
                <Upload size={34} style={{ color: brand }} strokeWidth={1.5} />
              )}
              <div className="text-center">
                <p className="font-bold text-[#0F172A] text-[14px]">
                  {step === "loading" ? "Reading PDF…" : "Drop your PDF here"}
                </p>
                <p className="text-[12px] text-[#94A3B8] mt-1">
                  {step === "loading" ? "Rendering pages, please wait" : "or click to browse"}
                </p>
              </div>
              <input ref={fileRef} type="file" accept="application/pdf" className="hidden"
                onChange={(e) => handleFile(e.target.files[0])} />
            </div>
          )}

          {/* ── PREVIEW ── */}
          {step === "preview" && (
            <>
              {/* File info */}
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${brand}12` }}>
                  <FileText size={18} style={{ color: brand }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#0F172A] text-[13px] truncate">{pdfFile?.name}</p>
                  <p className="text-[11px] text-[#94A3B8]">{previews.length} pages detected</p>
                </div>
              </div>

              {/* Page grid preview */}
              <div>
                <p className="text-[11px] font-bold text-[#8895A6] uppercase tracking-wide mb-2">Preview</p>
                <div className="grid grid-cols-4 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {previews.map((p) => (
                    <div key={p.num} className="relative">
                      <img
                        src={p.dataUrl}
                        alt={`Page ${p.num}`}
                        className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-100 shadow-sm"
                      />
                      <span className="absolute bottom-1 left-0 right-0 text-center text-[8px] font-bold text-white/90 bg-black/30">
                        {p.num}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sketchbook selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold text-[#8895A6] uppercase tracking-wide">
                    Import into sketchbook
                  </p>
                  <button
                    onClick={() => {
                       onClose();
                       navigate("/artist/sketchbooks/create", { state: { importedPdf: pdfFile } });
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold transition-opacity hover:opacity-70"
                    style={{ color: brand }}
                  >
                    <Plus size={12} strokeWidth={3} />
                    Create New
                  </button>
                </div>
                {sketchbooks.length === 0 ? (
                  <p className="text-[12px] text-[#94A3B8] bg-white rounded-xl border border-gray-100 p-4">
                    You have no sketchbooks yet. Create one first, then import.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto pr-1">
                    {sketchbooks.map((sb) => {
                      const sel = targetId === sb.id;
                      return (
                        <button
                          key={sb.id}
                          onClick={() => setTargetId(sb.id)}
                          className="flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all"
                          style={sel
                            ? { borderColor: brand, backgroundColor: `${brand}08` }
                            : { borderColor: "#F1F5F9", backgroundColor: "#fff" }}
                        >
                          <div
                            className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                            style={{ borderColor: sel ? brand : "#CBD5E1" }}
                          >
                            {sel && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brand }} />}
                          </div>
                          <BookOpen size={13} style={{ color: sel ? brand : "#94A3B8", flexShrink: 0 }} />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[13px] text-[#0F172A] truncate">{sb.title}</p>
                            <p className="text-[10px] text-[#94A3B8]">{sb.page_count ?? 0} pages currently</p>
                          </div>
                          {sel && <ChevronRight size={13} style={{ color: brand, flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── IMPORTING ── */}
          {step === "importing" && (
            <div className="flex flex-col items-center py-10 gap-6">
              <Loader2 size={40} className="animate-spin" style={{ color: brand }} />
              <div className="text-center">
                <p className="font-bold text-[#0F172A] text-[15px]">Importing pages…</p>
                <p className="text-[12px] text-[#94A3B8] mt-1">
                  {progress.done} / {progress.total} uploaded
                </p>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(progress.done / progress.total) * 100}%`, backgroundColor: brand }}
                />
              </div>
            </div>
          )}

          {/* ── DONE ── */}
          {step === "done" && (
            <div className="flex flex-col items-center py-10 gap-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: `${brand}15` }}>
                <CheckCircle2 size={36} style={{ color: brand }} />
              </div>
              <div className="text-center">
                <p className="font-bold text-[#0F172A] text-[16px]">Import complete!</p>
                <p className="text-[12px] text-[#94A3B8] mt-1">
                  {progress.total} pages added to "{targetBook?.title}"
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100 bg-white shrink-0">
          {step !== "importing" && (
            <button
              onClick={onClose}
              className="px-5 py-2 text-[13px] font-bold text-[#64748B] hover:bg-gray-50 rounded-lg transition-colors"
            >
              {step === "done" ? "Close" : "Cancel"}
            </button>
          )}
          {step === "preview" && sketchbooks.length > 0 && (
            <button
              onClick={handleImport}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-[13px] shadow-md transition-all"
              style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            >
              <Upload size={14} />
              Import {previews.length} Pages
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfImportModal;
