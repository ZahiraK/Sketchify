import React, { useState, useEffect, useRef } from "react";
import { Star, Scissors, GripVertical, X, Eye } from "lucide-react";

// Build pages array from files when entering step 3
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
  const [pages, setPages]           = useState([]);
  const [preview, setPreview]       = useState(null); // full-screen preview index
  const dragItem                    = useRef(null);
  const dragOverItem                = useRef(null);

  // Initialize pages from files when entering this step
  useEffect(() => {
    if (data.pages.length > 0) {
      setPages(data.pages);
    } else if (data.files.length > 0) {
      const built = buildPages(data.files);
      setPages(built);
      setData((p) => ({ ...p, pages: built }));
    }
  }, []);

  // Sync to parent whenever pages change
  const syncPages = (updated) => {
    setPages(updated);
    setData((p) => ({ ...p, pages: updated }));
  };

  // ── Drag & drop reorder ─────────────────────────────────────────────────
  const handleDragStart = (index) => { dragItem.current = index; };
  const handleDragEnter = (index) => { dragOverItem.current = index; };

  const handleDragEnd = () => {
    const from = dragItem.current;
    const to   = dragOverItem.current;
    if (from === null || to === null || from === to) return;

    const reordered = [...pages];
    const [moved]   = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const withOrder = reordered.map((p, i) => ({ ...p, order: i }));
    syncPages(withOrder);

    dragItem.current     = null;
    dragOverItem.current = null;
  };

  // ── Set cover ────────────────────────────────────────────────────────────
  const setCover = (id) => {
    const updated = pages.map((p) => ({ ...p, isCover: p.id === id }));
    syncPages(updated);
  };

  // ── Toggle spread (double page) ──────────────────────────────────────────
  const toggleSpread = (id) => {
    const updated = pages.map((p) =>
      p.id === id ? { ...p, isSpread: !p.isSpread } : p
    );
    syncPages(updated);
  };

  // ── Delete page ──────────────────────────────────────────────────────────
  const deletePage = (id) => {
    const remaining = pages.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i }));
    // If deleted was cover, make first page the cover
    const hasCover = remaining.some((p) => p.isCover);
    if (!hasCover && remaining.length > 0) remaining[0].isCover = true;
    syncPages(remaining);
  };

  if (pages.length === 0) {
    return (
      <div className="py-20 text-center text-[#8895A6]">
        <p className="text-[15px]">No pages yet. Go back and upload your files.</p>
      </div>
    );
  }

  const coverPage = pages.find((p) => p.isCover);

  return (
    <div className="flex flex-col gap-6 py-4 animate-fadeIn">

      {/* ── Header info ────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-bold text-[#0F172A]">
            {pages.length} page{pages.length !== 1 ? "s" : ""}
          </h3>
          <p className="text-[12px] text-[#8895A6] mt-0.5">
            Drag to reorder · ⭐ to set cover · ✂️ for double-page spread
          </p>
        </div>
        {coverPage && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-100">
            <Star size={12} fill="#F59E0B" className="text-amber-400" />
            <span className="text-[11px] font-semibold text-amber-600">
              Cover: {coverPage.isPDF ? "PDF" : coverPage.file.name.replace(/\.[^.]+$/, "").slice(0, 16)}
            </span>
          </div>
        )}
      </div>

      {/* ── Page grid ──────────────────────────────────────────────────────── */}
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
            {/* Card */}
            <div
              className="relative rounded-xl overflow-hidden border-2 transition-all"
              style={{
                aspectRatio:  page.isSpread ? "2/3" : "3/4",
                borderColor:  page.isCover ? "#F59E0B" : "transparent",
                boxShadow:    page.isCover ? "0 0 0 2px #F59E0B30" : "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              {/* Thumbnail */}
              {page.isPDF ? (
                <div className="w-full h-full bg-red-50 flex flex-col items-center justify-center gap-1">
                  <span className="text-2xl">📄</span>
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
                  <Star size={9} fill="white" className="text-white" />
                  <span className="text-[9px] font-bold text-white">Cover</span>
                </div>
              )}

              {/* Spread badge */}
              {page.isSpread && (
                <div className="absolute top-1.5 right-1.5 bg-purple-500 rounded-md px-1.5 py-0.5">
                  <span className="text-[9px] font-bold text-white">2-page</span>
                </div>
              )}

              {/* Drag handle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-black/50 rounded-lg p-1.5">
                  <GripVertical size={16} className="text-white" />
                </div>
              </div>

              {/* Hover action overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-end justify-center pb-2 gap-1 opacity-0 group-hover:opacity-100">
                {/* Preview */}
                <button
                  type="button"
                  onClick={() => setPreview(index)}
                  className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                  title="Preview"
                >
                  <Eye size={12} className="text-[#0F172A]" />
                </button>
                {/* Set cover */}
                {!page.isCover && (
                  <button
                    type="button"
                    onClick={() => setCover(page.id)}
                    className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-colors"
                    title="Set as cover"
                  >
                    <Star size={12} className="text-amber-500" />
                  </button>
                )}
                {/* Split spread */}
                <button
                  type="button"
                  onClick={() => toggleSpread(page.id)}
                  className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-purple-50 transition-colors"
                  title={page.isSpread ? "Single page" : "Mark as double-page spread"}
                >
                  <Scissors size={12} className={page.isSpread ? "text-purple-500" : "text-[#8895A6]"} />
                </button>
                {/* Delete */}
                <button
                  type="button"
                  onClick={() => deletePage(page.id)}
                  className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors"
                  title="Remove page"
                >
                  <X size={12} className="text-red-500" />
                </button>
              </div>
            </div>

            {/* Page number */}
            <p className="text-[10px] text-[#8895A6] font-medium text-center">
              {index + 1}
            </p>
          </div>
        ))}
      </div>

      {/* ── Legend ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: <GripVertical size={14} className="text-[#8895A6]" />, label: "Drag to reorder pages" },
          { icon: <Star size={14} className="text-amber-500" />,         label: "Tap ⭐ to set as cover"  },
          { icon: <Scissors size={14} className="text-purple-500" />,    label: "✂️ marks double-page spread" },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-2 p-3 bg-white border border-gray-100 rounded-xl">
            {icon}
            <span className="text-[11px] text-[#8895A6] font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* ── Full-screen preview modal ────────────────────────────────────────── */}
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
          {/* Prev / Next */}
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
        </div>
      )}
    </div>
  );
};

export default Step3Organize;
