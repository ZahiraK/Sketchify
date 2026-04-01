import React, { useState, useEffect, useCallback } from "react";
import { Archive, Upload, LayoutGrid, List, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import SketchbookCard from "../../components/ArtistStudio/SketchbookCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";
import CustomDropdown from "../../components/ArtistStudio/Customdropdown";
import EmptyCollection from "../../components/ArtistStudio/EmptyCollection";
import EditSketchbookModal from "../../components/ArtistStudio/EditSketchbookModal";
import DeleteConfirmModal from "../../components/ArtistStudio/DeleteConfirmModal";
import PdfImportModal from "../../components/ArtistStudio/PdfImportModal";

const TABS = [
  { label: "All",         value: ""           },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed",   value: "completed"   },
];

const SORT_OPTIONS = [
  { label: "Recently Opened", value: "recently_opened" },
  { label: "Newest",          value: "newest"          },
  { label: "Oldest",          value: "oldest"          },
  { label: "Title A–Z",       value: "title"           },
];

const MySketchbooks = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();

  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState("");
  const [sort, setSort]               = useState("recently_opened");
  const [view, setView]               = useState("grid");
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1, total: 0 });
  const [page, setPage]               = useState(1);
  const [editingSketchbook, setEditingSketchbook] = useState(null);
  const [pendingDelete, setPendingDelete]         = useState(null);  // sketchbook to delete
  const [deleting, setDeleting]                   = useState(false);
  const [pdfOpen, setPdfOpen]                     = useState(false);

  const fetchSketchbooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, page };
      if (activeTab) params.category = activeTab;
      const res = await axiosInstance.get("/artist/sketchbooks", { params });
      setSketchbooks(res.data.data);
      setPagination({
        current_page: res.data.current_page,
        last_page:    res.data.last_page,
        total:        res.data.total,
      });
    } catch {
      toast.error("Failed to load sketchbooks");
    } finally {
      setLoading(false);
    }
  }, [activeTab, sort, page]);

  useEffect(() => {
    fetchSketchbooks();
    window.scrollTo({ top: 0, behavior: "smooth" }); // scroll to top on page change
  }, [fetchSketchbooks]);

  // Reset to page 1 when filters or sort change
  useEffect(() => { setPage(1); }, [activeTab, sort]);

  const handleArchive = async (id) => {
    try {
      await axiosInstance.patch(`/artist/sketchbooks/${id}/archive`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sketchbook archived");
    } catch { toast.error("Failed to archive"); }
  };

  const handleDelete = (sketchbook) => {
    // Called by SketchbookCard — opens the premium confirmation modal
    setPendingDelete(sketchbook);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${pendingDelete.id}`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== pendingDelete.id));
      toast.success("Sketchbook deleted");
      setPendingDelete(null);
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label;

  return (
    <main className="flex-1 w-full px-4 py-6 md:px-6 md:py-8 max-w-6xl mx-auto">

      {/* ── Title + action buttons ──────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-5 md:mb-6 gap-3">
        <div>
          <h2 className="text-[22px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
            My Collection
          </h2>
          <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5 hidden sm:block">
            Digitize, organize, and showcase your artistic journey
          </p>
        </div>

        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          {/* Archive — icon only on mobile, full label on desktop */}
          <button
            onClick={() => navigate("/artist/sketchbooks/archived")}
            className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-xl border-2 border-gray-200 text-[12px] md:text-[13px] font-semibold text-[#0F172A] transition-all"
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = ""; e.currentTarget.style.color = ""; }}
          >
            <Archive size={14} />
            <span className="hidden sm:inline">View Archive</span>
          </button>

          {/* Import PDF — icon only on mobile */}
          <button
            onClick={() => setPdfOpen(true)}
            className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-xl text-white text-[12px] md:text-[13px] font-bold transition-all shadow-md"
            style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <Upload size={14} />
            <span className="hidden sm:inline">Import PDF</span>
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200 mb-4 md:mb-5" />

      {/* ── Filters + sort + view toggle ───────────────────────────────────── */}
      {/* Mobile: stacked — tabs scroll horizontally, sort+toggle below */}
      {/* Desktop: single row */}
      <div className="mb-4 md:mb-6">

        {/* Category tabs — scrollable on mobile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide mb-3 md:mb-0">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className="px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-[12px] md:text-[13px] font-semibold transition-all border flex-shrink-0"
              style={
                activeTab === tab.value
                  ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                  : { backgroundColor: "#fff", color: "#8895A6", borderColor: "#E5E7EB" }
              }
            >
              {/* Show full label on desktop, short label on mobile */}
              <span className="md:hidden">
                {tab.label === "Professional" ? "Pro" : tab.label}
              </span>
              <span className="hidden md:inline">{tab.label === "All" ? "All Works" : tab.label}</span>
            </button>
          ))}
        </div>

        {/* Sort + view toggle */}
        <div className="flex items-center justify-between md:justify-end gap-3 md:mt-0 mt-0 md:-mt-8">
          {/* Sort dropdown */}
          <CustomDropdown
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            brand={brand}
            prefix="Sort By :"
            align="right"
          />

          {/* Grid / List toggle */}
          <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setView("grid")}
              className="p-1.5 md:p-2 transition-colors"
              style={view === "grid" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setView("list")}
              className="p-1.5 md:p-2 transition-colors"
              style={view === "list" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 mb-5 md:mb-8" />

      {/* ── Empty state — full-page, replaces the grid ─────────────────────── */}
      {!loading && sketchbooks.length === 0 && (
        <EmptyCollection
          onAdd={() => navigate("/artist/sketchbooks/create")}
          brand={brand}
        />
      )}

      {/* ── Cards grid — only shown when there are sketchbooks ─────────────── */}
      {(loading || sketchbooks.length > 0) && (
      <div className={
        view === "grid"
          ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6"
          : "flex flex-col gap-3"
      }>

        {/* Add New Sketchbook card */}
        <div
          onClick={() => navigate("/artist/sketchbooks/create")}
          className="flex flex-col cursor-pointer group"
        >
          <div
            className="w-full mb-2 md:mb-3"
            style={{ aspectRatio: "3/4" }}
          >
            <div
              className="w-full h-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-all duration-300"
              style={{
                borderColor: "#D1D5DB",
                backgroundColor: "#FAFAFA",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = brand;
                e.currentTarget.style.backgroundColor = `${brand}08`;
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = `0 16px 32px ${brand}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#D1D5DB";
                e.currentTarget.style.backgroundColor = "#FAFAFA";
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
              }}
            >
              <div
                className="w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                style={{ backgroundColor: brand, boxShadow: `0 6px 18px ${brand}45` }}
              >
                <Plus size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="text-center px-2">
                <p className="font-bold text-[#0F172A] text-[11px] md:text-[13px]">New Sketchbook</p>
                <p className="text-[#94A3B8] text-[10px] mt-0.5 hidden sm:block">Create or upload</p>
              </div>
            </div>
          </div>
          <div>
            <p className="font-bold text-[#0F172A] text-[13px] truncate">Add New</p>
            <p className="text-[#94A3B8] text-[11px]">New sketchbook</p>
          </div>
        </div>

        {/* Skeletons */}
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <SketchbookCardSkeleton key={i} />
        ))}

        {/* Sketchbook cards */}
        {!loading && sketchbooks.map((sketchbook) => (
          <SketchbookCard
            key={sketchbook.id}
            sketchbook={sketchbook}
            brand={brand}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={() => setEditingSketchbook(sketchbook)}
            onClick={() => navigate(`/artist/sketchbooks/${sketchbook.id}`)}
          />
        ))}
      </div>
      )}

      {/* ── Pagination ─────────────────────────────────────────────────────── */}
      {pagination.last_page > 1 && (
        <div className="mt-8 md:mt-12 flex items-center justify-center gap-2">

          {/* Prev */}
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:border-gray-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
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

      {/* Simple count when only 1 page */}
      {pagination.last_page === 1 && pagination.total > 0 && (
        <div className="mt-8 md:mt-12 text-center text-[#8895A6] text-[12px] font-medium">
          {pagination.total} sketchbook{pagination.total !== 1 ? "s" : ""}
        </div>
      )}

      {/* ── Mobile FAB — floating add button ───────────────────────────────── */}
      {/* Only visible on mobile as a quick shortcut */}
      <button
        onClick={() => navigate("/artist/sketchbooks/create")}
        className="fixed bottom-6 right-4 md:hidden w-14 h-14 rounded-full flex items-center justify-center shadow-xl z-10 transition-transform active:scale-95"
        style={{ backgroundColor: brand, boxShadow: `0 6px 24px ${brand}50` }}
      >
        <Plus size={24} className="text-white" strokeWidth={2.5} />
      </button>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      {editingSketchbook && (
        <EditSketchbookModal 
          sketchbook={editingSketchbook} 
          brand={brand}
          onClose={() => setEditingSketchbook(null)}
          onSuccess={(updated) => {
             setSketchbooks(prev => prev.map(s => s.id === updated.id ? updated : s));
             setEditingSketchbook(null);
          }}
        />
      )}

      {/* ── Delete Confirmation Modal ──────────────────────────────────────── */}
      {pendingDelete && (
        <DeleteConfirmModal
          sketchbook={pendingDelete}
          loading={deleting}
          onConfirm={confirmDelete}
          onClose={() => !deleting && setPendingDelete(null)}
        />
      )}

      {/* ── PDF Import Modal ────────────────────────────────────────────────── */}
      {pdfOpen && (
        <PdfImportModal
          brand={brand}
          sketchbooks={sketchbooks}
          onClose={() => setPdfOpen(false)}
          onImported={(targetId) => {
            setPdfOpen(false);
            // Refresh the sketchbook that was imported into
            fetchSketchbooks();
          }}
        />
      )}
    </main>
  );
};

export default MySketchbooks;
