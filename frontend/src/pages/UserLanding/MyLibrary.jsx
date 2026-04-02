import React, { useState, useEffect, useCallback } from "react";
import { Search, LayoutGrid, List, ChevronDown, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import LibraryCard from "../../components/UserLanding/LibraryCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";

const MyLibrary = () => {
  const { t } = useTranslation();

  const TABS = [
    { label: t("library.tab_all"),          value: "All Works"    },
    { label: t("library.tab_personal"),     value: "personal"     },
    { label: t("library.tab_professional"), value: "professional" },
    { label: t("library.tab_completed"),    value: "completed"    },
  ];

  const SORT_OPTIONS = [
    { label: t("library.sort_recent"),  value: "recently_opened" },
    { label: t("library.sort_newest"),  value: "newest"          },
    { label: t("library.sort_oldest"),  value: "oldest"          },
    { label: t("library.sort_alpha"),   value: "title"           },
  ];

  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState("All Works");
  const [sort, setSort]               = useState("recently_opened");
  const [view, setView]               = useState("grid");
  const [search, setSearch]           = useState("");
  const [pagination, setPagination]   = useState({ current_page: 1, last_page: 1 });

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (activeTab !== "All Works") params.category = activeTab;
      if (search.trim()) params.search = search.trim();
      const res = await axiosInstance.get("/library", { params });
      setSketchbooks(res.data.data);
      setPagination({ current_page: res.data.current_page, last_page: res.data.last_page });
    } catch (err) {
      toast.error(t("library.load_error"));
    } finally {
      setLoading(false);
    }
  }, [activeTab, sort, search, t]);

  useEffect(() => {
    const timer = setTimeout(() => fetchLibrary(), 300);
    return () => clearTimeout(timer);
  }, [fetchLibrary]);

  useEffect(() => {
    fetchLibrary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnsave = async (id) => {
    try {
      await axiosInstance.post(`/sketchbooks/${id}/like`); 
      setSketchbooks((prev) => prev.filter((s) => s.id !== id));
      toast.success(t("library.removed"));
    } catch (err) {
      toast.error(t("library.remove_error"));
    }
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label;
  const filteredSketchbooks = sketchbooks;

  return (
    <div className="min-h-screen bg-white font-poppins flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pt-24 pb-10">
        
        {/* Title & Stats */}
        <div className="mb-12">
          <h1 className="text-4xl font-black text-[#0F172A] tracking-tight mb-4">{t("library.title")} <span className="text-[#6366F1]">Collection</span></h1>
          <p className="text-[#8895A6] text-lg max-w-2xl leading-relaxed">{t("library.subtitle")}</p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          
          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all border whitespace-nowrap cursor-pointer
                  ${activeTab === tab.value 
                    ? "bg-[#6366F1] text-white border-[#6366F1] shadow-lg shadow-[#6366F1]/20" 
                    : "bg-white text-[#8895A6] border-gray-200 hover:border-gray-300"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 md:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9DAABB]" />
              <input 
                type="text"
                placeholder={t("library.search_placeholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-[13px] outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-[13px] font-bold text-[#0F172A] hover:bg-gray-50 transition-colors">
                <Filter size={15} className="text-[#8895A6]" />
                <span>{t("library.sort")}: {currentSortLabel}</span>
                <ChevronDown size={14} className="text-[#8895A6]" />
              </button>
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

            <div className="hidden sm:flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button 
                onClick={() => setView("grid")}
                className={`p-2.5 transition-colors ${view === "grid" ? "bg-gray-100 text-[#6366F1]" : "text-[#8895A6] hover:bg-gray-50"}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button 
                onClick={() => setView("list")}
                className={`p-2.5 transition-colors ${view === "list" ? "bg-gray-100 text-[#6366F1]" : "text-[#8895A6] hover:bg-gray-50"}`}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="h-[1px] bg-gray-100 w-full mb-10" />

        {/* Grid / Content */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {Array.from({ length: 10 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}
          </div>
        ) : filteredSketchbooks.length > 0 ? (
          <div className={view === "grid" 
            ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8" 
            : "flex flex-col gap-4"
          }>
            {filteredSketchbooks.map((sb) => (
              <LibraryCard key={sb.id} sketchbook={sb} onUnsave={handleUnsave} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Search size={32} className="text-[#CBD5E1]" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A] mb-2">{t("library.no_results")}</h3>
            <p className="text-[#8895A6] max-w-xs mx-auto">{t("library.no_results_sub")}</p>
            <button 
              onClick={() => { setSearch(""); setActiveTab("All Works"); }}
              className="mt-6 text-[#6366F1] font-bold text-[14px] hover:underline"
            >
              {t("library.clear_filters")}
            </button>
          </div>
        )}

        {/* Pagination Info */}
        {!loading && pagination.last_page > 1 && (
          <div className="mt-16 pt-8 border-t border-gray-100 flex items-center justify-center text-[13px] text-[#8895A6] font-medium">
            {t("library.page")} {pagination.current_page} {t("library.of")} {pagination.last_page}
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default MyLibrary;
