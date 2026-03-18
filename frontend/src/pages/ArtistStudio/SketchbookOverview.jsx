import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Bell, Settings, Upload, X, ImagePlus } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

// ── Page Slot ─────────────────────────────────────────────────────────────────
const PageSlot = ({ index, page, brand, onUpload }) => {
  const fileRef = useRef(null);

  if (page) {
    return (
      <div className="flex flex-col gap-2">
        <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 shadow-sm">
          <img
            src={page.thumbnail || page.image_url_original}
            alt={`Page ${index + 1}`}
            className="w-full h-full object-cover"
          />
          {/* AI status badge */}
          {page.ai_status === "processing" && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {page.ai_status === "completed" && (
            <div
              className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: brand }}
            >
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Page {index + 1}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: brand }}
          >
            {page.ai_status === "completed" ? "AI PROCESSED" :
             page.ai_status === "processing" ? "PROCESSING..." :
             "READY FOR IMPORT"}
          </p>
        </div>
      </div>
    );
  }

  // Empty slot
  return (
    <div className="flex flex-col gap-2">
      <div
        onClick={() => fileRef.current.click()}
        className="aspect-[3/4] rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:border-gray-300 transition-all group bg-white"
      >
        <span className="text-[#CBD5E1] text-[22px] font-light group-hover:scale-110 transition-transform">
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
        <p className="text-[13px] font-semibold text-[#0F172A]">Page {index + 1}</p>
        <p className="text-[11px] font-bold text-[#CBD5E1] uppercase tracking-wider">
          READY FOR IMPORT
        </p>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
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

  // ── Fetch sketchbook + pages ───────────────────────────────────────────────
  useEffect(() => {
    const fetch = async () => {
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
    fetch();
  }, [id]);

  // ── Upload pages ──────────────────────────────────────────────────────────
  const handleUploadPages = async (files) => {
    if (!files?.length) return;
    setUploading(true);

    try {
      const uploadPromises = Array.from(files).map(async (file, i) => {
        const data = new FormData();
        data.append("image", file);
        data.append("order_index", pages.length + i);
        const res = await axiosInstance.post(
          `/artist/sketchbooks/${id}/pages`,
          data,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        return res.data.page;
      });

      const newPages = await Promise.all(uploadPromises);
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
        `/artist/sketchbooks/${id}/pages`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setPages((prev) => {
        const updated = [...prev];
        updated[index] = res.data.page;
        return updated;
      });
      toast.success("Page uploaded");
    } catch {
      toast.error("Failed to upload page");
    } finally {
      setUploading(false);
    }
  };

  const isEmpty = pages.length === 0;

  // Generate 8 slots — filled with real pages or empty placeholders
  const slots = Array.from({ length: Math.max(8, pages.length + 4) }, (_, i) => pages[i] || null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: brand }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] font-poppins flex flex-col" style={{ "--brand": brand }}>

      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-20">
        <h1
          className="text-[18px] font-bold tracking-tight cursor-pointer"
          onClick={() => navigate("/artist/sketchbooks")}
          style={{ color: "#0F172A" }}
        >
          Sketchfiy
        </h1>
        <div className="flex items-center gap-4">
          <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors relative">
            <Bell size={16} className="text-[#8895A6]" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: brand }} />
          </button>
          <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm">
            {user?.avatar_url
              ? <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              : <img src="https://i.pravatar.cc/40?img=5" alt="avatar" className="w-full h-full object-cover" />
            }
          </div>
        </div>
      </header>

      <main className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">

        {/* ── EMPTY STATE ───────────────────────────────────────────────────── */}
        {isEmpty && (
          <div className="flex flex-col items-center justify-center py-16 mb-12">
            {/* Cover mockup illustration */}
            <div className="relative mb-8">
              {/* Shadow card behind */}
              <div className="absolute inset-0 translate-x-3 translate-y-3 bg-gray-200 rounded-2xl" />
              {/* Main card */}
              <div className="relative bg-white rounded-2xl shadow-lg w-[220px] h-[160px] flex items-center justify-center border border-gray-100">
                {sketchbook?.cover?.image ? (
                  <img
                    src={sketchbook.cover.image}
                    alt="cover"
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <div className="w-[140px] h-[100px] rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${brand}15` }}
                  >
                    <ImagePlus size={32} style={{ color: brand }} strokeWidth={1.5} />
                  </div>
                )}
              </div>
              {/* Brand circle badge */}
              <div
                className="absolute -top-3 -right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-lg"
                style={{ backgroundColor: brand }}
              >
                <X size={14} className="text-white" strokeWidth={3} />
              </div>
            </div>

            <h2 className="text-[26px] font-bold text-[#0F172A] mb-3 tracking-tight">
              Your sketchbook is empty.
            </h2>
            <p className="text-[#8895A6] text-[14px] text-center max-w-sm leading-relaxed mb-8">
              Bring your physical strokes into the digital realm — start
              by uploading your first batch of pages.
            </p>

            <button
              onClick={() => uploadRef.current.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-bold text-[14px] transition-all disabled:opacity-60 shadow-lg"
              style={{ backgroundColor: brand, boxShadow: `0 4px 20px ${brand}40` }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              <Upload size={16} />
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

        {/* ── NOT EMPTY: top action bar ─────────────────────────────────────── */}
        {!isEmpty && (
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
                {sketchbook?.title}
              </h2>
              <p className="text-[#8895A6] text-[13px] mt-0.5">
                {pages.length} page{pages.length !== 1 ? "s" : ""} uploaded
              </p>
            </div>
            <button
              onClick={() => uploadRef.current.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all shadow-md"
              style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              <Upload size={15} />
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

        {/* ── STRUCTURE OVERVIEW ────────────────────────────────────────────── */}
        <div>
          {/* Section header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{ backgroundColor: brand }}
              >
                <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </div>
              <h3 className="text-[16px] font-bold text-[#0F172A]">Structure Overview</h3>
            </div>
            <button
              onClick={() => navigate(`/artist/sketchbooks/${id}/settings`)}
              style={{ color: brand }}
            >
              <Settings size={20} />
            </button>
          </div>

          {/* Page grid */}
          <div className="grid grid-cols-5 gap-5">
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

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 px-10 py-5 flex items-center justify-between mt-10">
        <p className="text-[11px] text-[#8895A6] font-medium">
          2026 ArtFlow Studio. All rights reserved.
        </p>
        <div className="flex gap-6 text-[11px] text-[#8895A6] font-medium">
          <button className="hover:text-[#0F172A] transition-colors">Terms Service</button>
          <button className="hover:text-[#0F172A] transition-colors">Privacy policy</button>
          <button className="hover:text-[#0F172A] transition-colors">Support</button>
        </div>
      </footer>
    </div>
  );
};

export default SketchbookOverview;