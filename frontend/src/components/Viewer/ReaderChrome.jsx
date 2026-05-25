import React from "react";
import { X, Share2, Bookmark, DollarSign, Heart } from "lucide-react";

const fmt = (url) => {
  if (!url) return url;
  if (url.startsWith("http://localhost")) {
    return url
      .replace("http://localhost:8000", "http://127.0.0.1:8000")
      .replace("http://localhost:80", "http://127.0.0.1:8000")
      .replace("http://localhost/", "http://127.0.0.1:8000/")
      .replace("http://localhost", "http://127.0.0.1:8000");
  }
  if (url.startsWith("http")) return url;
  if (url.startsWith("/storage/")) return `http://127.0.0.1:8000${url}`;
  return `http://127.0.0.1:8000/storage/${url}`;
};

export default function ReaderChrome({
  visible,
  artist,
  sketchbook,
  brand,
  isSaved,
  saving,
  onSave,
  isLiked,
  likesCount,
  onLike,
  liking,
  onShare,
  onExit,
  isForSale,
  onBuy,
  ownedLicenses,
}) {
  return (
    <>
      <div
        className={`reader-chrome-top absolute top-0 left-0 right-0 z-40 px-4 pt-4 pb-2 pointer-events-none transition-all duration-500 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
        }`}
      >
        <div
          className="mx-auto max-w-4xl flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl pointer-events-auto border"
          style={{
            background: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(16px)",
            borderColor: `${brand}25`,
            boxShadow: `0 8px 32px ${brand}12, 0 2px 8px rgba(15,23,42,0.06)`,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white shadow-sm" style={{ boxShadow: `0 0 0 2px ${brand}30` }}>
              {artist.avatar_url ? (
                <img src={fmt(artist.avatar_url)} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: brand }}>
                  {artist.display_name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0 hidden sm:block">
              <p className="text-[#0F172A] font-bold text-[13px] truncate leading-tight">{sketchbook.title}</p>
              <p className="text-[#8895A6] text-[11px] font-medium">by {artist.display_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={onLike}
              disabled={liking}
              title={isLiked ? "Unlike sketchbook" : "Like sketchbook"}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-bold transition-all disabled:opacity-50"
              style={
                isLiked
                  ? { backgroundColor: "#FFF1F2", color: "#E11D48", border: "1px solid #FDA4AF" }
                  : { backgroundColor: "#fff", color: "#475569", border: "1px solid #E2E8F0" }
              }
            >
              <Heart size={14} fill={isLiked ? "currentColor" : "none"} strokeWidth={2.5} />
              <span className="hidden md:inline text-[11px]">{likesCount > 0 ? likesCount : "Like"}</span>
            </button>
            <ChromeBtn onClick={onSave} disabled={saving} active={isSaved} brand={brand} title="Save">
              <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} strokeWidth={2.5} />
              <span className="hidden md:inline text-[11px]">{isSaved ? "Saved" : "Save"}</span>
            </ChromeBtn>
            <ChromeBtn onClick={onShare} brand={brand} title="Share">
              <Share2 size={14} strokeWidth={2.5} />
            </ChromeBtn>
            {isForSale && (
              <button
                type="button"
                onClick={onBuy}
                className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-xl text-[11px] font-bold text-white"
                style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}45` }}
              >
                <DollarSign size={13} />
                {ownedLicenses?.length > 0 ? "My License" : "Buy"}
              </button>
            )}
            <button type="button" onClick={onExit} className="w-9 h-9 rounded-xl flex items-center justify-center text-[#8895A6] hover:text-red-500 hover:bg-red-50 transition-all" title="Close">
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-opacity duration-700 ${visible ? "opacity-0" : "opacity-100"}`}>
        <p className="text-[10px] font-semibold tracking-widest uppercase text-[#8895A6]/80">Move cursor to show controls</p>
      </div>
    </>
  );
}

function ChromeBtn({ children, onClick, active, brand, disabled, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-bold transition-all disabled:opacity-50"
      style={
        active
          ? { backgroundColor: brand, color: "#fff", boxShadow: `0 4px 12px ${brand}40` }
          : { backgroundColor: "#fff", color: "#475569", border: "1px solid #E2E8F0" }
      }
    >
      {children}
    </button>
  );
}
