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
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import { BookmarkPlus, ChevronDown, Search } from "lucide-react";

const SketchbookHistory = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    // Modal
    const [saveModalOpenFor, setSaveModalOpenFor] = useState(null);
    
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

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                

                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">{t("user.library_history") || "Your Library History"}</h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">{t("user.history_sub") || "Continue where you left off. Revisit the sketchbooks and techniques you've been exploring."}</p>
                </div>

                {/* Filters Section */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-12">
                    {/* Search */}
                    <div className="flex-1 w-full relative">
                        <input
                            type="text"
                            placeholder={t("library.search_placeholder") || "Search your history..."}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-[#6f63ff] focus:ring-2 focus:ring-[#6f63ff]/20 outline-none text-gray-700 font-medium transition-all shadow-sm"
                        />
                        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        {/* Period Dropdown */}
                        <div className="relative flex-1 sm:flex-none">
                            <select
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                                className="w-full appearance-none bg-white border border-gray-200 rounded-2xl py-3 pl-4 pr-10 font-bold text-gray-700 text-sm shadow-sm focus:ring-2 focus:ring-[#6f63ff]/20 focus:border-[#6f63ff] outline-none cursor-pointer transition-all"
                            >
                                {periods.map(p => (
                                    <option key={p.id} value={p.id}>{p.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>

                        {/* Technique Dropdown */}
                        <div className="relative flex-1 sm:flex-none">
                            <select
                                value={activeTag}
                                onChange={(e) => setActiveTag(e.target.value)}
                                className="w-full appearance-none bg-[#6f63ff] border border-transparent rounded-2xl py-3 pl-4 pr-10 font-bold text-white text-sm shadow-sm hover:bg-[#5a45d1] focus:ring-2 focus:ring-offset-2 focus:ring-[#6f63ff] outline-none cursor-pointer transition-all"
                            >
                                {tags.map(tag => (
                                    <option key={tag.key} value={tag.key}>{tag.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/80 pointer-events-none" />
                        </div>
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
                                            setSaveModalOpenFor(item.sketchbook_id);
                                        }}
                                        className="ml-4 transition-colors p-1 text-gray-300 hover:text-[#6f63ff]"
                                    >
                                        <BookmarkPlus className="w-5 h-5" strokeWidth={2} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <SaveToListModal
                    isOpen={!!saveModalOpenFor}
                    onClose={() => setSaveModalOpenFor(null)}
                    sketchbookId={saveModalOpenFor}
                />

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
