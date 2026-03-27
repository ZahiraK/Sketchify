import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Heart } from "lucide-react";

const fmt = (url) => url && !url.startsWith("http") ? `http://127.0.0.1:8000${url}` : url;

const PublicSketchbookCard = ({
  sketchbook,
  username,
  brand = "#6366F1",
  baseViewerPath = "",
}) => {
  const navigate = useNavigate();

  // Guard — skip if sketchbook is undefined/null
  if (!sketchbook) return null;

  const coverImage = sketchbook.cover?.image ?? null;
  const coverColor = sketchbook.cover?.color ?? "#3B82F6";

  return (
    <div
      onClick={() => {
        const base = baseViewerPath || "";
        navigate(`${base}/profile/${username}/sketchbook/${sketchbook.id}/read`);
      }}
      className="flex flex-col cursor-pointer group"
    >
      {/* Cover */}
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden mb-2 shadow-sm group-hover:shadow-md transition-shadow">
        {coverImage ? (
          <img
            src={fmt(coverImage)}
            alt={sketchbook.title ?? "Sketchbook"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full" style={{ backgroundColor: coverColor }} />
        )}

        {/* Price badge */}
        {sketchbook.is_for_sale && sketchbook.price && (
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg shadow-sm">
            <p className="text-[10px] font-bold text-[#0F172A]">
              {sketchbook.price} MAD
            </p>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />
      </div>

      {/* Info */}
      <h3 className="font-semibold text-[#0F172A] text-[12px] md:text-[13px] truncate">
        {sketchbook.title ?? "Untitled"}
      </h3>
      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
        <div className="flex items-center gap-1 text-[#8895A6] text-[10px] md:text-[11px]">
          <BookOpen size={10} />
          <span>{sketchbook.page_count ?? 0} page{(sketchbook.page_count ?? 0) !== 1 ? "s" : ""}</span>
        </div>
        {(sketchbook.likes_count ?? 0) > 0 && (
          <div className="flex items-center gap-1 text-[#8895A6] text-[10px] md:text-[11px]">
            <Heart size={10} />
            <span>{sketchbook.likes_count}</span>
          </div>
        )}
        {sketchbook.updated_at && (
          <span className="text-[#CBD5E1] text-[10px] truncate">
            {sketchbook.updated_at}
          </span>
        )}
      </div>
    </div>
  );
};

export default PublicSketchbookCard;
