import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, RotateCcw, Trash2, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";

// ── Archived Card ─────────────────────────────────────────────────────────────
const ArchivedCard = ({ sketchbook, brand, onRestore, onDelete }) => (
  <div className="flex flex-col group">

    {/* Cover */}
    <div className="relative rounded-xl overflow-hidden mb-2 md:mb-3 aspect-[3/4] bg-gray-100 shadow-sm">
      {sketchbook.cover?.image ? (
        <img
          src={sketchbook.cover.image}
          alt={sketchbook.title}
          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
        />
      ) : (
        <div
          className="w-full h-full opacity-50 group-hover:opacity-100 transition-opacity"
          style={{ backgroundColor: sketchbook.cover?.color ?? "#3B82F6" }}
        />
      )}

      {/* Archived badge */}
      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 rounded-lg">
        <p className="text-[9px] font-bold text-white uppercase tracking-wider">Archived</p>
      </div>

      {/* Action buttons — visible on hover */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-end justify-center pb-3 gap-2 opacity-0 group-hover:opacity-100">
        {/* Restore */}
        <button
          onClick={(e) => { e.stopPropagation(); onRestore(sketchbook.id); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg text-[11px] font-bold shadow-lg transition-transform hover:scale-105"
          style={{ color: brand }}
        >
          <RotateCcw size={11} />
          Restore
        </button>
        {/* Delete permanently */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(sketchbook.id); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg text-[11px] font-bold text-red-500 shadow-lg transition-transform hover:scale-105"
        >
          <Trash2 size={11} />
          Delete
        </button>
      </div>
    </div>

    {/* Info */}
    <h3 className="font-semibold text-[#8895A6] text-[12px] md:text-[13px] mb-0.5 truncate">
      {sketchbook.title}
    </h3>
    <div className="flex items-center gap-1 md:gap-1.5 text-[#CBD5E1] text-[10px] md:text-[12px]">
      <BookOpen size={10} />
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

// ── Empty Archive State ───────────────────────────────────────────────────────
const EmptyArchive = ({ brand, onBack }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center px-4">
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg"
      style={{ backgroundColor: `${brand}15` }}
    >
      <BookOpen size={28} style={{ color: brand }} strokeWidth={1.5} />
    </div>
    <h3 className="text-[18px] font-bold text-[#0F172A] mb-2">Archive is empty</h3>
    <p className="text-[#8895A6] text-[13px] max-w-xs leading-relaxed mb-6">
      Sketchbooks you archive will appear here. You can restore them anytime.
    </p>
    <button
      onClick={onBack}
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all"
      style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
      onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
      onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
    >
      <ArrowLeft size={15} />
      Back to Collection
    </button>
  </div>
);

// ── Main ──────────────────────────────────────────────────────────────────────
const ArchivedSketchbooks = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();

  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1, total: 0 });
  const [page, setPage]               = useState(1);

  const fetchArchived = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/artist/sketchbooks/archived", { params: { page } });
      setSketchbooks(res.data.data);
      setPagination({
        current_page: res.data.current_page,
        last_page:    res.data.last_page,
        total:        res.data.total,
      });
    } catch {
      toast.error("Failed to load archive");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchArchived();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [fetchArchived]);

  // Restore — toggle archive off, remove from list
  const handleRestore = async (id) => {
    try {
      await axiosInstance.patch(`/artist/sketchbooks/${id}/archive`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      toast.success("Sketchbook restored to your collection");
    } catch {
      toast.error("Failed to restore sketchbook");
    }
  };

  // Permanent delete
  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this sketchbook? This cannot be undone.")) return;
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${id}`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      toast.success("Sketchbook permanently deleted");
    } catch {
      toast.error("Failed to delete sketchbook");
    }
  };

  return (
    <main className="flex-1 w-full px-4 py-6 md:px-6 md:py-8 max-w-6xl mx-auto">

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div className="flex items-center gap-3 md:gap-4">
          {/* Back arrow */}
          <button
            onClick={() => navigate("/artist/sketchbooks")}
            className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">
              Archive
            </h2>
            {!loading && (
              <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5">
                {pagination.total} archived sketchbook{pagination.total !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>

        {/* Restore all — only show if there are archived items */}
        {!loading && sketchbooks.length > 0 && (
          <button
            className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-xl border-2 text-[12px] md:text-[13px] font-semibold transition-all"
            style={{ borderColor: brand, color: brand }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${brand}10`; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ""; }}
            onClick={async () => {
              if (!window.confirm("Restore all archived sketchbooks?")) return;
              try {
                await Promise.all(sketchbooks.map((s) =>
                  axiosInstance.patch(`/artist/sketchbooks/${s.id}/archive`)
                ));
                setSketchbooks([]);
                setPagination((prev) => ({ ...prev, total: 0 }));
                toast.success("All sketchbooks restored");
              } catch {
                toast.error("Failed to restore all");
              }
            }}
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">Restore All</span>
          </button>
        )}
      </div>

      <div className="border-t border-gray-200 mb-6 md:mb-8" />

      {/* ── Grid ─────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
          {Array.from({ length: 6 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}
        </div>
      ) : sketchbooks.length === 0 ? (
        <EmptyArchive brand={brand} onBack={() => navigate("/artist/sketchbooks")} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
          {sketchbooks.map((sketchbook) => (
            <ArchivedCard
              key={sketchbook.id}
              sketchbook={sketchbook}
              brand={brand}
              onRestore={handleRestore}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* ── Pagination ───────────────────────────────────────────────────── */}
      {pagination.last_page > 1 && (
        <div className="mt-8 md:mt-12 flex items-center justify-center gap-2">
          {/* Prev */}
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:border-gray-300"
          >
            <ArrowLeft size={14} />
          </button>

          {/* Page numbers */}
          {Array.from({ length: pagination.last_page }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === pagination.last_page || Math.abs(p - page) <= 1)
            .reduce((acc, p, idx, arr) => {
              if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === "..." ? (
                <span key={"dots" + i} className="w-9 h-9 flex items-center justify-center text-[#8895A6] text-[13px]">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl text-[13px] font-semibold border-2 transition-all"
                  style={
                    page === p
                      ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                      : { backgroundColor: "#fff", color: "#8895A6", borderColor: "#E5E7EB" }
                  }
                  onMouseEnter={(e) => { if (page !== p) { e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; } }}
                  onMouseLeave={(e) => { if (page !== p) { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.color = "#8895A6"; } }}
                >
                  {p}
                </button>
              )
            )
          }

          {/* Next */}
          <button
            onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
            disabled={page === pagination.last_page}
            className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:border-gray-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </main>
  );
};

export default ArchivedSketchbooks;