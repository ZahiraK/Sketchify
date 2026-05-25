import React from "react";
import { BookOpen, Upload } from "lucide-react";
import ShareMenu from "./ShareMenu";

export default function OverviewTopBar({
  sketchbook,
  pagesCount,
  user,
  sketchbookId,
  brand,
  uploading,
  uploadRef,
  onUpload,
  onRead,
}) {
  return (
    <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
      <div className="min-w-0">
        <h2 className="text-[18px] md:text-[22px] font-bold text-[#0F172A] tracking-tight truncate">
          {sketchbook?.title}
        </h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5">
          {pagesCount} page{pagesCount !== 1 ? "s" : ""} · {sketchbook?.paper_format || "A4"}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onRead}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold border-2 border-gray-200 text-[#0F172A] hover:border-gray-300 transition-all"
        >
          <BookOpen size={14} />
          Read in 3D
        </button>
        <ShareMenu sketchbook={{ ...sketchbook, id: sketchbookId }} username={user?.username} brand={brand} />
        <button
          onClick={() => uploadRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-[13px] transition-all shadow-md flex-shrink-0"
          style={{ backgroundColor: brand }}
        >
          <Upload size={14} />
          {uploading ? "Uploading…" : "Add Pages"}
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
    </div>
  );
}
