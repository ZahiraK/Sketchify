import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Settings, Upload, X, ImagePlus } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

// ── Page Slot ─────────────────────────────────────────────────────────────────
const PageSlot = ({ index, page, brand, onUpload }) => {
  const fileRef = useRef(null);

  if (page) {
    return (
      <div className="flex flex-col gap-1.5 md:gap-2">
        <div className="relative aspect-[3/4] rounded-lg md:rounded-xl overflow-hidden bg-gray-100 shadow-sm">
          <img
            src={page.thumbnail || page.image_url_original}
            alt={`Page ${index + 1}`}
            className="w-full h-full object-cover"
          />
          {/* Processing spinner */}
          {page.ai_status === "processing" && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {/* Completed badge */}
          {page.ai_status === "completed" && (
            <div
              className="absolute top-1.5 right-1.5 w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: brand }}
            >
              <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </div>
        <div>
          <p className="text-[11px] md:text-[13px] font-semibold text-[#0F172A]">
            Page {index + 1}
          </p>
          <p
            className="text-[9px] md:text-[11px] font-bold uppercase tracking-wider"
            style={{ color: brand }}
          >
            {page.ai_status === "completed"  ? "AI PROCESSED"  :
             page.ai_status === "processing" ? "PROCESSING..." : "READY"}
          </p>
        </div>
      </div>
    );
  }

  // Empty slot
  return (
    <div className="flex flex-col gap-1.5 md:gap-2">
      <div
        onClick={() => fileRef.current.click()}
        className="aspect-[3/4] rounded-lg md:rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:border-gray-300 transition-all bg-white active:bg-gray-50"
      >
        <span className="text-[#CBD5E1] text-[16px] md:text-[22px] font-light">
          {String(index + 1).padStart(2, "0")}
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onUpload(e.target.files[0], index)}
        />
      </div>
      <div>
        <p className="text-[11px] md:text-[13px] font-semibold text-[#0F172A]">
          Page {index + 1}
        </p>
        <p className="text-[9px] md:text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider">
          IMPORT
        </p>
      </div>
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const SketchbookOverview = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const user      = useSelector((state) => state.auth?.user);
  const brand     = user?.brand_color || "#6366F1";
  const uploadRef = useRef(null);

  const [sketchbook, setSketchbook] = useState(null);
  const [pages, setPages]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [uploading, setUploading]   = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get(`/artist/sketchbooks/${id}`);
        setSketchbook(res.data.sketchbook);
        setPages(res.data.pages || []);
      } catch {
        toast.error("Failed to load sketchbook");
        navigate("/artist/sketchbooks");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleUploadPages = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const newPages = await Promise.all(
        Array.from(files).map(async (file, i) => {
          const data = new FormData();
          data.append("image", file);
          data.append("order_index", pages.length + i);
          const res = await axiosInstance.post(
            `/artist/sketchbooks/${id}/pages`, data,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          return res.data.page;
        })
      );
      setPages((prev) => [...prev, ...newPages]);
      toast.success(`${newPages.length} page${newPages.length > 1 ? "s" : ""} uploaded`);
    } catch {
      toast.error("Failed to upload pages");
    } finally {
      setUploading(false);
    }
  };

  const handleSlotUpload = async (file, index) => {
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append("image", file);
      data.append("order_index", index);
      const res = await axiosInstance.post(
        `/artist/sketchbooks/${id}/pages`, data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setPages((prev) => { const u = [...prev]; u[index] = res.data.page; return u; });
      toast.success("Page uploaded");
    } catch {
      toast.error("Failed to upload page");
    } finally {
      setUploading(false);
    }
  };

  const isEmpty = pages.length === 0;
  // Mobile shows 4 slots wide, desktop 5 — always show at least 8 empty slots
  const slots = Array.from({ length: Math.max(8, pages.length + 4) }, (_, i) => pages[i] || null);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div
          className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: brand }}
        />
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-5xl mx-auto w-full">

      {/* ── Empty state ─────────────────────────────────────────────────── */}
      {isEmpty && (
        <div className="flex flex-col items-center justify-center py-10 md:py-16 mb-8 md:mb-12">

          {/* Cover mockup illustration */}
          <div className="relative mb-6 md:mb-8">
            <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 md:translate-x-3 md:translate-y-3 bg-gray-200 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg w-[180px] h-[130px] md:w-[220px] md:h-[160px] flex items-center justify-center border border-gray-100">
              {sketchbook?.cover?.image ? (
                <img
                  src={sketchbook.cover.image}
                  alt="cover"
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <div
                  className="w-[110px] h-[80px] md:w-[140px] md:h-[100px] rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${brand}15` }}
                >
                  <ImagePlus size={28} style={{ color: brand }} strokeWidth={1.5} />
                </div>
              )}
            </div>
            {/* Brand badge */}
            <div
              className="absolute -top-2.5 -right-2.5 md:-top-3 md:-right-3 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center shadow-lg"
              style={{ backgroundColor: brand }}
            >
              <X size={13} className="text-white" strokeWidth={3} />
            </div>
          </div>

          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] mb-2 md:mb-3 tracking-tight text-center">
            Your sketchbook is empty.
          </h2>
          <p className="text-[#8895A6] text-[13px] md:text-[14px] text-center max-w-xs md:max-w-sm leading-relaxed mb-6 md:mb-8 px-4">
            Bring your physical strokes into the digital realm — start by uploading your first batch of pages.
          </p>

          <button
            onClick={() => uploadRef.current.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-6 md:px-8 py-3 md:py-3.5 rounded-xl text-white font-bold text-[13px] md:text-[14px] transition-all disabled:opacity-60 shadow-lg"
            style={{ backgroundColor: brand, boxShadow: `0 4px 20px ${brand}40` }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <Upload size={15} />
            {uploading ? "Uploading..." : "Upload Pages"}
          </button>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUploadPages(e.target.files)}
          />
        </div>
      )}

      {/* ── Top bar when pages exist ────────────────────────────────────── */}
      {!isEmpty && (
        <div className="flex items-center justify-between mb-6 md:mb-8 gap-3">
          <div>
            <h2 className="text-[18px] md:text-[22px] font-bold text-[#0F172A] tracking-tight truncate">
              {sketchbook?.title}
            </h2>
            <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5">
              {pages.length} page{pages.length !== 1 ? "s" : ""} uploaded
            </p>
          </div>
          <button
            onClick={() => uploadRef.current.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-xl text-white font-bold text-[12px] md:text-[13px] transition-all shadow-md flex-shrink-0"
            style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <Upload size={14} />
            {uploading ? "Uploading..." : "Add Pages"}
          </button>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUploadPages(e.target.files)}
          />
        </div>
      )}

      {/* ── Structure Overview ──────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 md:w-6 md:h-6 rounded-md flex items-center justify-center"
              style={{ backgroundColor: brand }}
            >
              <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </div>
            <h3 className="text-[14px] md:text-[16px] font-bold text-[#0F172A]">
              Structure Overview
            </h3>
          </div>
          <button
            onClick={() => navigate(`/artist/sketchbooks/${id}/settings`)}
            style={{ color: brand }}
            className="p-1"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* Grid — 4 cols on mobile, 5 on md+ */}
        <div className="grid grid-cols-4 md:grid-cols-5 gap-2.5 md:gap-5">
          {slots.map((page, i) => (
            <PageSlot
              key={i}
              index={i}
              page={page}
              brand={brand}
              onUpload={handleSlotUpload}
            />
          ))}
        </div>
      </div>
    </main>
  );
};

export default SketchbookOverview;