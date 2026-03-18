import React, { useState, useEffect, useCallback } from "react";
import { Archive, Upload, LayoutGrid, List, ChevronDown } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import SketchbookCard from "../../components/ArtistStudio/SketchbookCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";
import EmptyCollection from "../../components/ArtistStudio/EmptyCollection";
import { useNavigate } from "react-router-dom"; 

const TABS = [
  { label: "All Works",    value: ""             },
  { label: "Personal",     value: "personal"     },
  { label: "Professional", value: "professional" },
  { label: "Completed",    value: "completed"    },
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
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1 });

  const fetchSketchbooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (activeTab) params.category = activeTab;
      const res = await axiosInstance.get("/artist/sketchbooks", { params });
      setSketchbooks(res.data.data);
      setPagination({ current_page: res.data.current_page, last_page: res.data.last_page });
    } catch {
      toast.error("Failed to load sketchbooks");
    } finally {
      setLoading(false);
    }
  }, [activeTab, sort]);

  useEffect(() => { fetchSketchbooks(); }, [fetchSketchbooks]);

  // We keep this just in case you navigate back here with new data later
  const handleCreated = (s) => setSketchbooks((prev) => [s, ...prev]);

  const handleArchive = async (id) => {
    try {
      await axiosInstance.patch(`/artist/sketchbooks/${id}/archive`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sketchbook archived");
    } catch { toast.error("Failed to archive"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this sketchbook? This cannot be undone.")) return;
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${id}`);
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sketchbook deleted");
    } catch { toast.error("Failed to delete"); }
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label;

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">

      {/* Title + actions */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-[26px] font-bold text-[#0F172A] tracking-tight">My Collection</h2>
          <p className="text-[#8895A6] text-[13px] mt-0.5">
            Digitize, organize, and showcase your artistic journey
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-gray-200 text-[13px] font-semibold text-[#0F172A] transition-all cursor-pointer"
            style={{ "--hover-color": brand }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = ""; e.currentTarget.style.color = ""; }}
          >
            <Archive size={15} />
            View Archive
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-[13px] font-bold transition-colors shadow-lg cursor-pointer"
            style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            <Upload size={15} />
            Import PDF
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200 mb-5" />

      {/* Filters + sort + view */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className="px-4 py-2 rounded-lg text-[13px] font-semibold transition-all border cursor-pointer"
              style={
                activeTab === tab.value
                  ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                  : { backgroundColor: "#fff", color: "#8895A6", borderColor: "#E5E7EB" }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="relative flex items-center gap-1.5">
            <svg className="w-4 h-4 text-[#8895A6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M6 12h12M9 17h6" />
            </svg>
            <span className="text-[13px] font-semibold text-[#8895A6]">Sort By :</span>
            <span className="text-[13px] font-bold text-[#0F172A]">{currentSortLabel}</span>
            <ChevronDown size={14} className="text-[#8895A6]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Grid / List toggle */}
          <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setView("grid")}
              className="p-2 transition-colors cursor-pointer"
              style={view === "grid" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              onClick={() => setView("list")}
              className="p-2 transition-colors cursor-pointer"
              style={view === "list" ? { backgroundColor: brand, color: "#fff" } : { color: "#8895A6" }}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 mb-8" />

      {/* Cards */}
      <div className={view === "grid" ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6" : "flex flex-col gap-3"}>

        {/* Add New - NOW NAVIGATES TO ROUTE */}
        <div
          onClick={() => navigate("/artist/sketchbooks/create")}
          className="flex flex-col items-center gap-3 cursor-pointer group"
        >
          <div
            className="w-full aspect-[3/4] rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center transition-all"
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = brand; e.currentTarget.style.backgroundColor = `${brand}10`; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = ""; e.currentTarget.style.backgroundColor = ""; }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
              style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
              </svg>
            </div>
          </div>
          <div className="text-center">
            <p className="font-bold text-[#0F172A] text-[13px]">Add New Sketchbook</p>
            <p className="text-[#8895A6] text-[11px]">Upload or Create Digital Cover</p>
          </div>
        </div>

        {loading && Array.from({ length: 4 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}

        {!loading && sketchbooks.map((sketchbook) => (
          <SketchbookCard
            key={sketchbook.id}
            sketchbook={sketchbook}
            brand={brand}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={() => toast("Edit coming soon")}
          />
        ))}

        {/* Empty Collection - NOW NAVIGATES TO ROUTE */}
        {!loading && sketchbooks.length === 0 && (
          <EmptyCollection onAdd={() => navigate("/artist/sketchbooks/create")} brand={brand} />
        )}
      </div>

      {/* Pagination */}
      <div className="mt-12 text-center text-[#8895A6] text-[12px] font-medium">
        Page {pagination.current_page} of {pagination.last_page}
      </div>

    </main>
  );
};

export default MySketchbooks;