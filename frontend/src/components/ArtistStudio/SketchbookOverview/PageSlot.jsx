import React, { useRef } from "react";
import { ImagePlus, Edit3, Star, GripVertical, Trash2 } from "lucide-react";
import { getImageUrl } from "../../../utils/imageUrl";

export default function PageSlot({
  index,
  page,
  brand,
  onUpload,
  onEdit,
  onSetCover,
  onDelete,
  onPreview,
  dragStart,
  dragEnter,
  dragEnd,
}) {
  const fileRef = useRef(null);

  if (page) {
    const imgSrc = getImageUrl(page.thumbnail || page.display || page.image_url_original);
    return (
      <div
        className="flex flex-col gap-1.5 group cursor-grab active:cursor-grabbing"
        draggable
        onDragStart={() => dragStart(index)}
        onDragEnter={() => dragEnter(index)}
        onDragEnd={dragEnd}
        onDragOver={(e) => e.preventDefault()}
      >
        <div
          className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-sm border-2 transition-all"
          style={{ borderColor: page.is_starred ? "#F59E0B" : "transparent" }}
        >
          {imgSrc ? (
            <img src={imgSrc} alt={`Page ${index + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <span className="text-gray-300 text-[11px] font-bold">No image</span>
            </div>
          )}

          <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/50 rounded-md p-1">
              <GripVertical size={11} className="text-white" />
            </div>
          </div>

          {page.is_starred && (
            <div className="absolute top-1.5 left-1.5 bg-amber-400 rounded-md px-1.5 py-0.5 flex items-center gap-0.5">
              <Star size={8} fill="white" className="text-white" />
              <span className="text-[8px] font-bold text-white">Cover</span>
            </div>
          )}

          {(page.ai_status === "processing" || page.ai_status === "pending") && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <div
            className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-end justify-center pb-2 gap-1.5 opacity-0 group-hover:opacity-100 cursor-pointer"
            onClick={() => onPreview?.(page)}
          >
            {imgSrc && onEdit && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEdit(page); }}
                title="Edit image"
                className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                style={{ color: brand }}
              >
                <Edit3 size={12} />
              </button>
            )}
            {!page.is_starred && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onSetCover(page); }}
                title="Set as cover"
                className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-colors"
              >
                <Star size={12} className="text-amber-500" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onDelete(page); }}
                title="Delete page"
                className="w-8 h-8 bg-red-500/90 rounded-lg flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <Trash2 size={12} className="text-white" />
              </button>
            )}
          </div>
        </div>
        <p className="text-[10px] text-[#8895A6] font-medium text-center">{index + 1}</p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-1.5"
      onDragEnter={() => dragEnter(index)}
      onDragOver={(e) => e.preventDefault()}
    >
      <div
        onClick={() => fileRef.current?.click()}
        className="aspect-[3/4] rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-gray-300 transition-all bg-white"
      >
        <span className="text-[#CBD5E1] text-[16px] font-light mb-1">{String(index + 1).padStart(2, "0")}</span>
        <ImagePlus size={13} className="text-gray-300" />
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => onUpload(e.target.files[0], index)}
        />
      </div>
      <p className="text-[10px] text-[#CBD5E1] font-medium text-center">{index + 1}</p>
    </div>
  );
}
