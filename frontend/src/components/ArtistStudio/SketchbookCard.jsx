import React from "react";
import { BookOpen, MoreVertical, Archive, Trash2, Edit2 } from "lucide-react";
import { useState } from "react";

const SketchbookCard = ({ sketchbook, onArchive, onDelete, onEdit }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex flex-col group cursor-pointer">
      {/* Cover */}
      <div className="relative rounded-xl overflow-hidden mb-3 aspect-[3/4] bg-gray-100 shadow-sm group-hover:shadow-md transition-shadow">
        {sketchbook.cover?.image ? (
          <img
            src={sketchbook.cover.image}
            alt={sketchbook.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          // Fallback color cover when no image
          <div
            className="w-full h-full"
            style={{ backgroundColor: sketchbook.cover?.color ?? "#3B82F6" }}
          />
        )}

        {/* Hover overlay with actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

        {/* Three dot menu */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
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
                  onClick={(e) => { e.stopPropagation(); onEdit(sketchbook); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onArchive(sketchbook.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Archive size={13} /> Archive
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(sketchbook.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info */}
      <h3 className="font-semibold text-[#0F172A] text-[14px] mb-1 truncate">
        {sketchbook.title}
      </h3>
      <div className="flex items-center gap-1.5 text-[#8895A6] text-[12px]">
        <BookOpen size={12} />
        <span>{sketchbook.page_count} page</span>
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

export default SketchbookCard;