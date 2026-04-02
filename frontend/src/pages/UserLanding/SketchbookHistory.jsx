import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import i18n from "../../i18n";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { formatRelativeTime } from "../../utils/dateFormat";

const SketchbookHistory = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    // Filters
    const [search, setSearch] = useState("");
    const [period, setPeriod] = useState("all"); // all, today, week, month
    const [activeTag, setActiveTag] = useState("All");

    const tags = [
        { key: "All", label: t("artists.all") || "All" },
        { key: "Pencil", label: t("artists.pencil") || "Pencil" },
        { key: "Watercolor", label: t("artists.watercolor") || "Watercolor" },
        { key: "Pen", label: t("artists.pen") || "Pen" },
        { key: "Digital", label: t("artists.digital") || "Digital" },
        { key: "Oil", label: t("artists.oil") || "Oil" },
        { key: "Acrylic", label: t("artists.acrylic") || "Acrylic" }
    ];
    const periods = [
        { id: "all", label: t("user.all_time") || "All Time" },
        { id: "today", label: t("user.today") || "Today" },
        { id: "week", label: t("user.this_week") || "This Week" },
        { id: "month", label: t("user.this_month") || "This Month" }
    ];

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchHistory(1, search, period, activeTag);
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [search, period, activeTag]);

    const fetchHistory = async (pageNum, s, p, t) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/history", {
                params: {
                    page: pageNum,
                    search: s,
                    period: p,
                    tag: t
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

    const handleSaveToggle = async (sketchbookId) => {
        try {
            const response = await axiosInstance.post(`/sketchbooks/${sketchbookId}/like`);
            if (response.status === 200) {
                // Update local state
                setHistory(prev => prev.map(item => {
                    if (item.sketchbook_id === sketchbookId) {
                        return { ...item, is_liked: response.data.liked };
                    }
                    return item;
                }));

                if (response.data.liked) {
                    toast.success(t("user.saved_library") || "Added to library");
                } else {
                    toast.success(t("user.removed_library") || "Removed from library");
                }
            }
        } catch (error) {
            console.error("Error toggling save:", error);
            toast.error("Failed to update library");
        }
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                

                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">{t("user.library_history") || "Your Library History"}</h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">{t("user.history_sub") || "Continue where you left off. Revisit the sketchbooks and techniques you've been exploring."}</p>
                </div>

                {/* Filters Section */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 mb-12">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder={t("library.search_placeholder") || "Search in your library..."}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-[#6f63ff] font-medium transition-all"
                            />
                            <svg className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        {/* Period Filter */}
                        <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl">
                            {periods.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setPeriod(p.id)}
                                    className={`px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                                        period === p.id 
                                            ? "bg-white text-[#6f63ff] shadow-sm" 
                                            : "text-gray-400 hover:text-gray-600"
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tag Filters */}
                    <div className="mt-8 flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
                        <span className="text-xs font-black text-gray-300 uppercase tracking-widest mr-2">{t("user.techniques") || "Techniques"}:</span>
                        {tags.map(tag => (
                            <button
                                key={tag.key}
                                onClick={() => setActiveTag(tag.key)}
                                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                    activeTag === tag.key
                                        ? "bg-[#6f63ff] text-white"
                                        : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                                }`}
                            >
                                {tag.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* History Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {history.map((item, index) => (
                        <div 
                            key={item.id || index} 
                            onClick={() => navigate(`/sketchbook/${item.sketchbook_id}`)}
                            className="group cursor-pointer bg-white rounded-[32px] p-4 shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-50"
                        >
                            <div className="relative aspect-square rounded-[24px] overflow-hidden mb-5">
                                <img
                                    src={getImageUrl(item.image) || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"}
                                    alt={item.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                    <div className="bg-white/90 backdrop-blur-md rounded-xl py-2 px-3 flex items-center justify-center gap-2">
                                        <span className="text-[10px] font-black text-[#6f63ff] uppercase tracking-wider">{t("user.continue_sketching") || "Continue Sketching"}</span>
                                        <svg className="w-4 h-4 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="px-1 pb-2">
                                <h3 className="text-lg font-bold text-gray-900 mb-1 truncate leading-tight">{item.title}</h3>
                                <div className="flex items-center justify-between">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-gray-400 truncate">{t("search.by") || "By"} {item.artist}</p>
                                        <span key={i18n.language} className="text-[10px] font-black text-gray-300 uppercase">{formatRelativeTime(item.last_viewed_at)}</span>
                                    </div>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSaveToggle(item.sketchbook_id);
                                        }}
                                        className={`ml-4 transition-colors p-1 ${item.is_liked ? 'text-[#6f63ff]' : 'text-gray-300 hover:text-[#6f63ff]'}`}
                                    >
                                        <svg className="w-5 h-5" fill={item.is_liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                            <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-20 flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]"></div>
                        <p className="text-gray-400 font-bold text-sm">{t("user.searching_inspiration") || "Searching your archives..."}</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && history.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[40px] border border-gray-100">
                        <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <p className="text-gray-400 font-bold">{t("library.no_results_sub") || "You haven't explored anything matching these filters yet."}</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-white text-[#6f63ff] border border-gray-100 font-black py-4 px-12 rounded-2xl flex items-center gap-3 hover:bg-[#6f63ff] hover:text-white hover:border-[#6f63ff] transition-all duration-300 shadow-sm"
                        >
                            {t("user.view_older") || "View Older History"}
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default SketchbookHistory;
