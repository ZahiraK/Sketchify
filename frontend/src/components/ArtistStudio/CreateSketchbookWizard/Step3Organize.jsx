import React, { useState, useEffect, useRef } from "react";
import { Star, GripVertical, X, Eye, Edit3, RotateCw, FileText } from "lucide-react";
import ImageEditorModal from "./ImageEditorModal";

// Build pages array from files
const buildPages = (files) =>
  files.map((file, i) => ({
    id:       `page-${i}-${file.name}`,
    file,
    isCover:  i === 0,
    isSpread: false,
    order:    i,
    preview:  URL.createObjectURL(file),
    isPDF:    file.type === "application/pdf",
  }));

const Step3Organize = ({ data, setData, brand }) => {
  const [pages, setPages]       = useState([]);
  const [preview, setPreview]   = useState(null);
  const [editingPage, setEditingPage] = useState(null);
  const dragItem     = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => {
    if (data.pages.length > 0) {
      setPages(data.pages);
    } else if (data.files.length > 0) {
      const built = buildPages(data.files);
      setPages(built);
      setData((p) => ({ ...p, pages: built }));
    }
  }, []);

  const syncPages = (updated) => {
    setPages(updated);
    setData((p) => ({ ...p, pages: updated }));
  };

  // ── Drag reorder ────────────────────────────────────────────────────────────
  const handleDragStart = (i) => { dragItem.current = i; };
  const handleDragEnter = (i) => { dragOverItem.current = i; };
  const handleDragEnd   = () => {
    const from = dragItem.current;
    const to   = dragOverItem.current;
    if (from === null || to === null || from === to) return;
    const next = [...pages];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    syncPages(next.map((p, i) => ({ ...p, order: i })));
    dragItem.current = null;
    dragOverItem.current = null;
  };

  // ── Set cover ────────────────────────────────────────────────────────────────
  const setCover = (id) =>
    syncPages(pages.map((p) => ({ ...p, isCover: p.id === id })));

  // ── Delete ───────────────────────────────────────────────────────────────────
  const deletePage = (id) => {
    const remaining = pages.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i }));
    if (!remaining.some((p) => p.isCover) && remaining.length > 0) remaining[0].isCover = true;
    syncPages(remaining);
  };

  // ── Image editor callback ────────────────────────────────────────────────────
  const handleEditorConfirm = (result) => {
    if (result.type === "single") {
      const updated = pages.map((p) =>
        p.id === editingPage.id ? { ...result.page, id: p.id, isCover: p.isCover, order: p.order } : p
      );
      syncPages(updated);
    } else if (result.type === "split") {
      // Replace this page with two pages
      const idx = pages.findIndex((p) => p.id === editingPage.id);
      const [pageA, pageB] = result.pages;
      const next = [
        ...pages.slice(0, idx),
        { ...pageA, id: `${editingPage.id}_a`, isCover: editingPage.isCover, order: idx },
        { ...pageB, id: `${editingPage.id}_b`, isCover: false, order: idx + 1 },
        ...pages.slice(idx + 1).map((p) => ({ ...p, order: p.order + 1 })),
      ];
      syncPages(next);
    }
    setEditingPage(null);
  };

  if (pages.length === 0) {
    return (
      <div className="py-20 text-center text-[#8895A6]">
        <p>No pages yet. Go back and upload your files.</p>
      </div>
    );
  }

  const coverPage = pages.find((p) => p.isCover);

  return (
    <div className="flex flex-col gap-6 py-4 animate-fadeIn">

      {/* ── Header ──────────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-bold text-[#0F172A]">
            {pages.length} page{pages.length !== 1 ? "s" : ""}
          </h3>
          <p className="text-[12px] text-[#8895A6] mt-0.5">
            Drag to reorder · Click a page to edit · Star to set cover
          </p>
        </div>
        {coverPage && !coverPage.isPDF && (
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-10 rounded-md overflow-hidden border-2"
              style={{ borderColor: "#F59E0B" }}
            >
              <img src={coverPage.preview} alt="cover" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Cover</p>
              <p className="text-[11px] font-semibold text-[#0F172A] truncate max-w-[80px]">
                {coverPage.file?.name?.replace(/\.[^.]+$/, "").slice(0, 12) || `Page ${coverPage.order + 1}`}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Page Grid ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {pages.map((page, index) => (
          <div
            key={page.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragEnter={() => handleDragEnter(index)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => e.preventDefault()}
            className="flex flex-col gap-1.5 group"
            style={{ cursor: "grab" }}
          >
            <div
              className="relative rounded-xl overflow-hidden border-2 transition-all"
              style={{
                aspectRatio: "3/4",
                borderColor: page.isCover ? "#F59E0B" : "transparent",
                boxShadow: page.isCover
                  ? "0 0 0 3px rgba(245,158,11,0.2)"
                  : "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              {/* Thumbnail */}
              {page.isPDF ? (
                <div className="w-full h-full bg-red-50 flex flex-col items-center justify-center gap-1">
                  <FileText size={28} className="text-red-400 opacity-80" />
                  <span className="text-[10px] text-red-400 font-bold">PDF</span>
                </div>
              ) : (
                <img
                  src={page.preview}
                  alt={`Page ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Cover badge */}
              {page.isCover && (
                <div className="absolute top-1.5 left-1.5 bg-amber-400 rounded-md px-1.5 py-0.5 flex items-center gap-0.5">
                  <Star size={8} fill="white" className="text-white" />
                  <span className="text-[8px] font-bold text-white">Cover</span>
                </div>
              )}

              {/* Drag handle */}
              <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-black/50 rounded-md p-1">
                  <GripVertical size={11} className="text-white" />
                </div>
              </div>

              {/* Hover action bar */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-end justify-center pb-1.5 gap-1 opacity-0 group-hover:opacity-100">
                {/* Preview */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setPreview(index); }}
                  className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                  title="Full-screen preview"
                >
                  <Eye size={11} className="text-[#0F172A]" />
                </button>

                {/* Edit */}
                {!page.isPDF && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setEditingPage(page); }}
                    className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                    title="Edit page"
                    style={{ color: brand }}
                  >
                    <Edit3 size={11} />
                  </button>
                )}

                {/* Set cover */}
                {!page.isCover && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setCover(page.id); }}
                    className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-colors"
                    title="Set as cover"
                  >
                    <Star size={11} className="text-amber-500" />
                  </button>
                )}

                {/* Delete */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
                  className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                  title="Remove page"
                >
                  <X size={11} className="text-red-500" />
                </button>
              </div>
            </div>

            {/* Page label */}
            <p className="text-[10px] text-[#8895A6] font-medium text-center">{index + 1}</p>
          </div>
        ))}
      </div>

      {/* ── Legend ────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          { icon: <GripVertical size={13} className="text-[#8895A6]" />, text: "Drag to reorder pages" },
          { icon: <Star size={13} className="text-amber-500" />,         text: "Star icon to set as cover" },
          { icon: <Edit3 size={13} className="text-[#6366F1]" />,        text: "Edit icon for full editing" },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-2 p-3 bg-white border border-gray-100 rounded-xl">
            {icon}
            <span className="text-[11px] text-[#8895A6] font-medium">{text}</span>
          </div>
        ))}
      </div>

      {/* ── Full-screen preview ────────────────────────────────────────────────── */}
      {preview !== null && pages[preview] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <X size={18} className="text-white" />
          </button>
          <p className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-[13px] font-medium">
            Page {preview + 1} of {pages.length}
          </p>
          {!pages[preview].isPDF && (
            <img
              src={pages[preview].preview}
              alt=""
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          )}
          {preview > 0 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setPreview(preview - 1); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {preview < pages.length - 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setPreview(preview + 1); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
          {/* Open in editor from preview */}
          {!pages[preview].isPDF && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditingPage(pages[preview]);
                setPreview(null);
              }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-[13px] transition-all"
              style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}50` }}
            >
              <RotateCw size={14} />
              Edit this page
            </button>
          )}
        </div>
      )}

      {/* ── Image Editor Modal ─────────────────────────────────────────────────── */}
      {editingPage && (
        <ImageEditorModal
          page={editingPage}
          brand={brand}
          onConfirm={handleEditorConfirm}
          onClose={() => setEditingPage(null)}
        />
      )}
    </div>
  );
};

export default Step3Organize;
