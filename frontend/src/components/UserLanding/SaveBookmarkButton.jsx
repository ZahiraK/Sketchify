import React from "react";
import { BookmarkPlus, BookmarkCheck } from "lucide-react";

const SaveBookmarkButton = ({
  isSaved = false,
  onClick,
  className = "",
  size = 20,
  variant = "inline",
  loading = false,
}) => {
  const base =
    variant === "overlay"
      ? "absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
      : "flex items-center justify-center p-1 rounded-full transition-colors";

  const savedClass =
    variant === "overlay"
      ? "text-[#6f63ff]"
      : "text-[#6f63ff] bg-[#f4f2ff]";

  const idleClass =
    variant === "overlay"
      ? "text-gray-400 hover:text-[#6f63ff]"
      : "text-gray-400 hover:text-[#6f63ff] hover:bg-[#f4f2ff]";

  return (
    <button
      type="button"
      aria-label={isSaved ? "Remove from saved" : "Save to list"}
      title={isSaved ? "Remove from saved" : "Save to list"}
      onClick={onClick}
      disabled={loading}
      className={`${base} ${isSaved ? savedClass : idleClass} ${loading ? "opacity-60 cursor-wait" : ""} ${className}`}
    >
      {isSaved ? (
        <BookmarkCheck size={size} strokeWidth={2} className="fill-current" />
      ) : (
        <BookmarkPlus size={size} strokeWidth={1.5} />
      )}
    </button>
  );
};

export default SaveBookmarkButton;
