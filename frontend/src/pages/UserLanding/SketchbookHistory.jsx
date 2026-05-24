import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { formatRelativeTime } from "../../utils/dateFormat";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import { BookmarkPlus, ChevronDown, Search } from "lucide-react";

const SketchbookHistory = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [saveModalOpenFor, setSaveModalOpenFor] = useState(null);

    const [search, setSearch] = useState("");
    const [period, setPeriod] = useState("all");
    const [activeTag, setActiveTag] = useState("All");
    const [tags, setTags] = useState([{ key: "All", label: t("artists.all") || "All" }]);
    const [showTagMoreOpen, setShowTagMoreOpen] = useState(false);
    const tagMoreRef = useRef(null);

    const VISIBLE_TAGS = 3;

    const periods = [
        { id: "all", label: t("user.all_time") || "All Time" },
        { id: "today", label: t("user.today") || "Today" },
        { id: "week", label: t("user.this_week") || "This Week" },
        { id: "month", label: t("user.this_month") || "This Month" }
    ];

    const pillClass = (active) =>
        `px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
            active
                ? "bg-[#6f63ff] text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
        }`;

    const allTag = tags[0];
    const techniqueTags = tags.slice(1);
    const visibleTags = techniqueTags.slice(0, VISIBLE_TAGS - 1);
    const moreTags = techniqueTags.slice(VISIBLE_TAGS - 1);

    useEffect(() => {
        const handler = (e) => {
            if (tagMoreRef.current && !tagMoreRef.current.contains(e.target)) {
                setShowTagMoreOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    useEffect(() => {
        const fetchTags = async () => {
            try {
                const res = await axiosInstance.get("/marketplace/tags");
                const fromApi = (res.data.tags || []).map((tag) => ({
                    key: tag,
                    label: tag,
                }));
                setTags([{ key: "All", label: t("artists.all") || "All" }, ...fromApi]);
            } catch (err) {
                console.error("Failed to load technique tags:", err);
            }
        };
        fetchTags();
    }, [t]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchHistory(1, search, period, activeTag);
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [search, period, activeTag]);

    const fetchHistory = async (pageNum, s, p, tag) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/history", {
                params: {
                    page: pageNum,
                    search: s,
                    period: p,
                    tag: tag
                }
            });
            if (response.data.success) {
                if (pageNum === 1) {
                    setHistory(response.data.data);
                } else {
                    setHistory(prev => [...prev, ...response.data.data]);
                }
                setHasMore(response.data.meta.current_page < response.data.meta.last_page);
                setPage(pageNum);
            }
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        fetchHistory(page + 1, search, period, activeTag);
    };

    const clearFilters = () => {
        setSearch("");
        setPeriod("all");
        setActiveTag("All");
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full">

                <div className="mb-8">
                    <h1 className="text-[34px] font-semibold tracking-tight text-gray-900 mb-2">
                        {t("user.library_history") || "Your Library History"}
                    </h1>
                    <p className="mt-2 text-sm text-gray-400 max-w-2xl">
                        {t("user.history_sub") || "Continue where you left off. Revisit the sketchbooks and techniques you've been exploring."}
                    </p>
                </div>

                {/* Search + Filters */}
                <div className="mb-6 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm overflow-visible">
                    <div className="flex items-center gap-3">
                        <div className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-[#F9FAFB] px-4 py-2 focus-within:border-[#6f63ff] transition-colors">
                            <Search size={14} className="text-gray-400 shrink-0" />
                            <input
                                type="text"
                                placeholder={t("library.search_placeholder") || "Search your history..."}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent w-full min-w-0"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0 min-w-0">
                            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar min-w-0">
                                {periods.map((p) => (
                                    <button
                                        key={p.id}
                                        onClick={() => setPeriod(p.id)}
                                        className={pillClass(period === p.id)}
                                    >
                                        {p.label}
                                    </button>
                                ))}

                                <span className="w-px h-5 bg-gray-200 shrink-0 mx-0.5" />

                                {allTag && (
                                    <button
                                        key={allTag.key}
                                        onClick={() => setActiveTag(allTag.key)}
                                        className={pillClass(activeTag === allTag.key)}
                                    >
                                        {allTag.label}
                                    </button>
                                )}
                                {visibleTags.map((tag) => (
                                    <button
                                        key={tag.key}
                                        onClick={() => setActiveTag(tag.key)}
                                        className={pillClass(activeTag === tag.key)}
                                    >
                                        {tag.label}
                                    </button>
                                ))}
                            </div>

                            {moreTags.length > 0 && (
                                <div className="relative shrink-0" ref={tagMoreRef}>
                                    <button
                                        type="button"
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowTagMoreOpen((v) => !v);
                                        }}
                                        className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                                            moreTags.some((c) => c.key === activeTag)
                                                ? "bg-[#6f63ff] text-white border-[#6f63ff] shadow-sm"
                                                : "bg-white text-gray-500 border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                        }`}
                                    >
                                        More{" "}
                                        <ChevronDown
                                            size={11}
                                            className={`transition-transform ${showTagMoreOpen ? "rotate-180" : ""}`}
                                        />
                                    </button>
                                    {showTagMoreOpen && (
                                        <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] py-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                                            {moreTags.map((tag) => (
                                                <button
                                                    key={tag.key}
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveTag(tag.key);
                                                        setShowTagMoreOpen(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                                                        activeTag === tag.key
                                                            ? "text-[#6f63ff] bg-indigo-50"
                                                            : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                                                    }`}
                                                >
                                                    {tag.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* History Grid */}
                {!loading && history.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {history.map((item, index) => (
                            <div
                                key={item.id || index}
                                onClick={() => navigateToSketchbook(navigate, item)}
                                className="group cursor-pointer min-w-0"
                            >
                                <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                                    <img
                                        src={getImageUrl(item.image) || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"}
                                        alt={item.title}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                                </div>

                                <div className="flex justify-between items-start px-1">
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-[15px] font-bold text-gray-900 mb-1 truncate">
                                            {item.title}
                                        </h3>
                                        <p className="text-[11px] text-gray-400 truncate">
                                            {t("search.by") || "By"} {item.artist}
                                        </p>
                                        <span key={i18n.language} className="text-[11px] text-gray-400">
                                            {formatRelativeTime(item.last_viewed_at)}
                                        </span>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSaveModalOpenFor(item.sketchbook_id);
                                        }}
                                        className="transition-colors text-gray-400 hover:text-[#6f63ff] flex items-center justify-center p-1 rounded-full hover:bg-[#f4f2ff] ml-2"
                                    >
                                        <BookmarkPlus className="w-5 h-5" strokeWidth={1.5} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <SaveToListModal
                    isOpen={!!saveModalOpenFor}
                    onClose={() => setSaveModalOpenFor(null)}
                    sketchbookId={saveModalOpenFor}
                />

                {loading && (
                    <div className="text-center py-20 flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]"></div>
                        <p className="text-gray-400 font-semibold text-sm">
                            {t("user.searching_inspiration") || "Searching your archives..."}
                        </p>
                    </div>
                )}

                {!loading && history.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">
                            {t("library.no_results") || "No results found"}
                        </h3>
                        <p className="text-sm text-gray-400 mb-6">
                            {t("library.no_results_sub") || "You haven't explored anything matching these filters yet."}
                        </p>
                        <button
                            onClick={clearFilters}
                            className="px-6 py-2.5 bg-[#6f63ff] text-white rounded-xl text-sm font-bold hover:bg-[#5a45d1] transition-colors"
                        >
                            {t("library.clear_filters") || "Clear all filters"}
                        </button>
                    </div>
                )}

                {hasMore && !loading && (
                    <div className="mt-10 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-indigo-50 text-[#6f63ff] font-bold py-3 px-8 rounded-xl flex items-center gap-2 hover:bg-[#6f63ff] hover:text-white transition-all duration-300 text-sm"
                        >
                            {t("user.view_older") || "View Older History"}
                            <ChevronDown size={16} />
                        </button>
                    </div>
                )}
            </main>

            <Footer />
            <style>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
};

export default SketchbookHistory;
