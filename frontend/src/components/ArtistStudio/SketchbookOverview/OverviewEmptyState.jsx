import React from "react";
import { Upload, ImagePlus } from "lucide-react";
import { getImageUrl } from "../../../utils/imageUrl";

export default function OverviewEmptyState({
  sketchbook,
  brand,
  uploading,
  uploadRef,
  onUpload,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 md:py-16 mb-8 md:mb-8 animate-fadeIn">
      <div
        className="relative mb-8 group cursor-pointer hover:-translate-y-1 transition-transform duration-300"
        onClick={() => uploadRef.current?.click()}
      >
        <div
          className="absolute inset-0 bg-white/40 blur-2xl rounded-full scale-150 pointer-events-none"
          style={{ backgroundColor: `${brand}15` }}
        />
        <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-[16px] shadow-sm transition-transform duration-300 group-hover:translate-x-3 group-hover:translate-y-3" />
        <div className="relative bg-white rounded-[16px] shadow-lg w-[140px] h-[100px] md:w-[180px] md:h-[130px] flex items-center justify-center border border-gray-100 overflow-hidden z-10 transition-all duration-300 group-hover:shadow-xl">
          <div className="absolute inset-0 border-2 border-dashed border-gray-200 rounded-[16px] pointer-events-none m-2.5 opacity-60" />
          {sketchbook?.cover?.image ? (
            <img src={getImageUrl(sketchbook.cover.image)} alt="cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-[80px] h-[60px] rounded-xl flex flex-col items-center justify-center gap-1.5" style={{ backgroundColor: `${brand}08` }}>
              <ImagePlus size={24} style={{ color: brand }} strokeWidth={1.5} className="opacity-80" />
              <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: brand }}>No Pages</span>
            </div>
          )}
        </div>
      </div>

      <h2 className="text-[24px] md:text-[30px] font-bold text-[#0F172A] mb-3 tracking-tight text-center">
        This sketchbook is empty
      </h2>
      <p className="text-[#8895A6] text-[14px] md:text-[15px] text-center max-w-sm leading-relaxed mb-8 px-4">
        It looks like all pages have been removed. Upload images or a PDF document to begin filling it up again.
      </p>

      <button
        onClick={() => uploadRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-bold text-[15px] transition-all disabled:opacity-60 shadow-lg group hover:shadow-xl hover:scale-[1.02]"
        style={{ backgroundColor: brand, boxShadow: `0 8px 24px ${brand}40` }}
      >
        <Upload size={16} className="transition-transform group-hover:-translate-y-0.5" />
        {uploading ? "Uploading…" : "Upload Pages"}
      </button>
      <input
        ref={uploadRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        className="hidden"
        onChange={(e) => onUpload(e.target.files)}
      />
    </div>
  );
}
