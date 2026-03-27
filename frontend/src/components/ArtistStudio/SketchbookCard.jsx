import React, { useState } from "react";
import { BookOpen, MoreVertical, Archive, Trash2, Edit2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const fmt = (url) => url && !url.startsWith("http") ? `http://127.0.0.1:8000${url}` : url;

const SketchbookCard = ({ sketchbook, brand = "#6366F1", onArchive, onDelete, onEdit, onClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (onClick) onClick();
    else navigate(`/artist/sketchbooks/${sketchbook.id}`);
  };

  return (
    <div className="flex flex-col group cursor-pointer" onClick={handleCardClick}>

      {/* Cover image */}
      <div className="relative rounded-xl overflow-hidden mb-2 md:mb-3 aspect-[3/4] bg-gray-100 shadow-sm group-hover:shadow-md transition-shadow">
        {sketchbook.cover?.image ? (
          <img
            src={fmt(sketchbook.cover.image)}
            alt={sketchbook.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className="w-full h-full flex items-end p-3"
            style={{ backgroundColor: sketchbook.cover?.color ?? "#3B82F6" }}
          >
            <span
              className="text-white/30 font-black leading-none select-none"
              style={{ fontSize: "clamp(2.5rem, 8vw, 4.5rem)" }}
            >
              {sketchbook.title?.[0]?.toUpperCase() ?? "S"}
            </span>
          </div>
        )}


        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

        {/* Three dot menu — shows on hover (desktop) or always (mobile) */}
        <div className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className="w-7 h-7 md:w-8 md:h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors"
            >
              <MoreVertical size={13} className="text-gray-600" />
            </button>

            {menuOpen && (
              <>
                {/* Backdrop to close menu */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }}
                />
                <div className="absolute right-0 top-9 bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-36 z-20">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(sketchbook); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Edit2 size={12} /> Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onArchive(sketchbook.id); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Archive size={12} /> Archive
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(sketchbook.id); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Info */}
      <h3 className="font-semibold text-[#0F172A] text-[12px] md:text-[14px] mb-0.5 truncate">
        {sketchbook.title}
      </h3>
      <div className="flex items-center gap-1 md:gap-1.5 text-[#8895A6] text-[10px] md:text-[12px]">
        <BookOpen size={10} className="md:w-3 md:h-3" />
        <span>{sketchbook.page_count} page</span>
        {sketchbook.updated_at && (
          <>
            <span>•</span>
            <span className="truncate">{sketchbook.updated_at}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default SketchbookCard;
