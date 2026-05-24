import React, { useState } from "react";
import { BookOpen, MoreVertical, HeartOff, User } from "lucide-react";
import { getImageUrl } from "../../utils/imageUrl";

const LibraryCard = ({ sketchbook, onUnsave, overrideUnsaveLabel, onOpen }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const artistName =
    sketchbook.artist ||
    sketchbook.user?.display_name ||
    sketchbook.user?.username ||
    "Unknown";

  return (
    <div
      className="flex flex-col group cursor-pointer min-w-0"
      onClick={() => onOpen?.(sketchbook)}
    >
      {/* Cover */}
      <div className="relative rounded-xl overflow-hidden mb-3 aspect-[3/4] bg-gray-100 shadow-sm group-hover:shadow-md transition-shadow">
        {sketchbook.cover?.image ? (
          <img
            src={getImageUrl(sketchbook.cover.image)}
            alt={sketchbook.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ backgroundColor: sketchbook.cover?.color ?? "#3B82F6" }}
          />
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

        {/* Action Menu */}
        <div className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors"
            >
              <MoreVertical size={14} className="text-gray-600" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-9 bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-40 z-10">
                <button
                  onClick={(e) => { e.stopPropagation(); onUnsave(sketchbook.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-red-500 hover:bg-red-50 transition-colors font-medium"
                >
                  <HeartOff size={13} /> {overrideUnsaveLabel || "Unsave to Library"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info */}
      <h3 className="font-semibold text-[#0F172A] text-[14px] mb-0.5 truncate">
        {sketchbook.title}
      </h3>
      
      <div className="flex items-center gap-1 mb-1.5 overflow-hidden">
        <User size={11} className="text-[#8895A6] shrink-0" />
        <span className="text-[#8895A6] text-[12px] truncate">By {artistName}</span>
      </div>

      <div className="flex items-center gap-1.5 text-[#8895A6] text-[11px] font-medium">
        <div className="flex items-center gap-1">
          <BookOpen size={11} />
          <span>{sketchbook.page_count} pages</span>
        </div>
        {sketchbook.updated_at && (
          <>
            <span>•</span>
            <span>{sketchbook.updated_at}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default LibraryCard;
