import React, { useState, useRef, useCallback } from "react";
import { X, ImagePlus, FileText, AlertCircle } from "lucide-react";

const MAX_FILES    = 80;
const MAX_SIZE_MB  = 10;
const ACCEPTED_IMG = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ACCEPTED_PDF = ["application/pdf"];
const ACCEPTED_ALL = [...ACCEPTED_IMG, ...ACCEPTED_PDF];

const formatBytes = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Step2Upload = ({ data, setData, brand, forceErrors }) => {
  const [dragOver, setDragOver]   = useState(false);
  const [errors, setErrors]       = useState([]);
  const imageRef = useRef(null);
  const pdfRef   = useRef(null);

  const filesError = forceErrors && data.files.length === 0
    ? "Please upload at least one image or PDF."
    : "";

  const processFiles = useCallback((incoming) => {
    const errs   = [];
    const valid  = [];
    const existing = new Set(data.files.map((f) => f.name + f.size));

    Array.from(incoming).forEach((file) => {
      if (!ACCEPTED_ALL.includes(file.type)) {
        errs.push(`"${file.name}" — unsupported format.`);
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        errs.push(`"${file.name}" exceeds ${MAX_SIZE_MB}MB.`);
        return;
      }
      const key = file.name + file.size;
      if (existing.has(key)) {
        errs.push(`"${file.name}" already added.`);
        return;
      }
      valid.push(file);
    });

    setErrors(errs);

    if (valid.length > 0) {
      setData((p) => {
        const merged = [...p.files, ...valid].slice(0, MAX_FILES);
        return { ...p, files: merged };
      });
    }
  }, [data.files, setData]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  const removeFile = (index) => {
    setData((p) => ({ ...p, files: p.files.filter((_, i) => i !== index) }));
  };

  const isPDF  = (f) => f.type === "application/pdf";
  const isImg  = (f) => ACCEPTED_IMG.includes(f.type);

  return (
    <div className="flex flex-col gap-6 py-4 animate-fadeIn">

      {/* ── Drop zone ──────────────────────────────────────────────────────── */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className="rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 py-14 px-6 text-center cursor-pointer"
        style={{
          borderColor:     filesError ? "#F87171" : dragOver ? brand : "#E2E8F0",
          backgroundColor: dragOver ? `${brand}08` : filesError ? "#FEF2F2" : "#FAFAFA",
        }}
        onClick={() => imageRef.current?.click()}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
          style={{ backgroundColor: brand, boxShadow: `0 8px 24px ${brand}40` }}
        >
          <ImagePlus size={28} className="text-white" strokeWidth={1.8} />
        </div>
        <div>
          <p className="font-bold text-[#0F172A] text-[15px] mb-1">
            {dragOver ? "Drop your files here" : "Upload your sketchbook pages"}
          </p>
          <p className="text-[#8895A6] text-[13px]">
            Drag & drop images here, or click to browse
          </p>
          <p className="text-[#9DAABB] text-[11px] mt-1">
            JPG, PNG, WEBP — max {MAX_SIZE_MB}MB per file · up to {MAX_FILES} pages
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); imageRef.current?.click(); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all"
            style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}30` }}
          >
            <ImagePlus size={15} />
            Select Images
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); pdfRef.current?.click(); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-bold text-[13px] transition-all"
            style={{ borderColor: brand, color: brand }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${brand}08`}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ""}
          >
            <FileText size={15} />
            Import PDF
          </button>
        </div>
      </div>

      {/* Hidden inputs */}
      <input
        ref={imageRef}
        type="file"
        multiple
        accept={ACCEPTED_IMG.join(",")}
        className="hidden"
        onChange={(e) => processFiles(e.target.files)}
      />
      <input
        ref={pdfRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => processFiles(e.target.files)}
      />

      {/* ── Error messages ─────────────────────────────────────────────────── */}
      {filesError && (
        <p className="flex items-center gap-2 text-red-500 text-[12px] font-semibold -mt-2">
          <AlertCircle size={14} />
          {filesError}
        </p>
      )}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-3 -mt-2">
          {errors.map((e, i) => (
            <p key={i} className="text-red-500 text-[12px] font-medium flex items-center gap-1.5">
              <AlertCircle size={12} /> {e}
            </p>
          ))}
        </div>
      )}

      {/* ── File list ──────────────────────────────────────────────────────── */}
      {data.files.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-bold text-[#0F172A]">
              {data.files.length} file{data.files.length !== 1 ? "s" : ""} selected
            </p>
            <button
              type="button"
              onClick={() => setData((p) => ({ ...p, files: [] }))}
              className="text-[12px] font-semibold text-red-400 hover:text-red-600 transition-colors"
            >
              Remove all
            </button>
          </div>

          {/* Image thumbnails grid */}
          {data.files.some(isImg) && (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 mb-3">
              {data.files.filter(isImg).map((file, i) => {
                const url = URL.createObjectURL(file);
                const globalIdx = data.files.indexOf(file);
                return (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden group bg-gray-100">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(globalIdx)}
                      className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} className="text-white" strokeWidth={3} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* PDF list */}
          {data.files.filter(isPDF).map((file, i) => {
            const globalIdx = data.files.indexOf(file);
            return (
              <div
                key={i}
                className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl mb-2"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#0F172A] truncate">{file.name}</p>
                  <p className="text-[11px] text-[#8895A6]">{formatBytes(file.size)} · PDF — pages extracted on upload</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(globalIdx)}
                  className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 transition-colors flex-shrink-0"
                >
                  <X size={14} className="text-[#8895A6] hover:text-red-500" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Tip ────────────────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 p-4 bg-white border border-gray-100 rounded-2xl">
        <span className="text-lg mt-0.5">💡</span>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A] mb-0.5">Pro tip</p>
          <p className="text-[12px] text-[#8895A6] leading-relaxed">
            You can reorder, rename, split double-pages, and set your cover in the next step. 
            Upload all pages first, then organize.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Step2Upload;
