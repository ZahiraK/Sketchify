import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FollowButton from "../../components/UserLanding/FollowButton";
import { Search, ChevronDown, Users, AlertCircle, Loader2 } from "lucide-react";

const Artists = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [showMoreOpen, setShowMoreOpen] = useState(false);
    const moreRef = useRef(null);
    const VISIBLE_CATS = 4; // max pills shown before "More"

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setShowMoreOpen(false); };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);
    const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [activeFilter, setActiveFilter] = useState(searchParams.get("category") || "All");
    const [categories, setCategories] = useState([{ label: t("artists.all"), value: "All" }]);
    const allCategory = categories[0];
    const styleCategories = categories.slice(1);
    const visibleStyles = styleCategories.slice(0, VISIBLE_CATS - 1);
    const moreStyles = styleCategories.slice(VISIBLE_CATS - 1);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axiosInstance.get("/artists/categories");
                if (response.data.success) {
                    const fromApi = (response.data.categories || []).map((cat) => ({
                        label: cat,
                        value: cat,
                    }));
                    setCategories([{ label: t("artists.all"), value: "All" }, ...fromApi]);
                }
            } catch (err) {
                console.error("Failed to load artist categories:", err);
                setCategories([{ label: t("artists.all"), value: "All" }]);
            }
        };

        fetchCategories();
    }, [t]);

    // Sync URL params
    const updateUrl = useCallback((cat, q) => {
        const sp = new URLSearchParams();
        if (cat && cat !== "All") sp.set("category", cat);
        if (q) sp.set("search", q);
        setSearchParams(sp, { replace: true });
    }, [setSearchParams]);

    // Debounce search
    useEffect(() => {
        const t = setTimeout(() => {
            if (searchInput !== search) {
                setSearch(searchInput);
                updateUrl(activeFilter, searchInput);
            }
        }, 500);
        return () => clearTimeout(t);
    }, [searchInput, search, activeFilter, updateUrl]);

    const fetchArtists = useCallback(async (pageNum, category, q, append = false) => {
        try {
            append ? setLoadingMore(true) : setLoading(true);
            setError(null);
            const response = await axiosInstance.get("/artists", {
                params: { page: pageNum, category, search: q || undefined }
            });
            if (response.data.success) {
                const newData = response.data.data || [];
                setArtists(prev => append ? [...prev, ...newData] : newData);
                setHasMore(response.data.meta?.current_page < response.data.meta?.last_page);
                setPage(pageNum);
            } else {
                setError(response.data.message || "Failed to load artists.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, []);

    // Refetch when filter or search changes
    useEffect(() => {
        fetchArtists(1, activeFilter, search);
    }, [activeFilter, search, fetchArtists]);

    const handleFilterChange = (val) => {
        setActiveFilter(val);
        updateUrl(val, search);
    };

    const handleLoadMore = () => {
        if (!loadingMore) fetchArtists(page + 1, activeFilter, search, true);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearch(searchInput);
        updateUrl(activeFilter, searchInput);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full">

                {/* Hero Title */}
                <div className="mb-8">
                    <h1 className="text-[34px] font-semibold tracking-tight text-gray-900 mb-2">
                        {t("artists.discover_title")} <span className="text-[#6f63ff]">Near You</span>
                    </h1>
                    <p className="mt-2 text-sm text-gray-400">{t("artists.discover_sub")}</p>
                </div>

                {/* Search + Filters */}
                <div className="mb-6 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm overflow-visible">
                    <div className="flex items-center gap-3">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-[#F9FAFB] px-4 py-2 focus-within:border-[#6f63ff] transition-colors"
                        >
                            <Search size={14} className="text-gray-400 shrink-0" />
                            <input
                                type="text"
                                placeholder="Search artists..."
                                value={searchInput}
                                onChange={e => setSearchInput(e.target.value)}
                                className="outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent w-full min-w-0"
                            />
                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={() => { setSearchInput(""); setSearch(""); updateUrl(activeFilter, ""); }}
                                    className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
                                >
                                    ✕
                                </button>
                            )}
                        </form>

                        <div className="flex items-center gap-2 shrink-0 min-w-0">
                            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar min-w-0">
                                {allCategory && (
                                    <button
                                        key={allCategory.value}
                                        onClick={() => handleFilterChange(allCategory.value)}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                                            activeFilter === allCategory.value
                                                ? "bg-[#6f63ff] text-white shadow-sm"
                                                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                        }`}
                                    >
                                        {allCategory.label}
                                    </button>
                                )}
                                {visibleStyles.map(catObj => (
                                    <button
                                        key={catObj.value}
                                        onClick={() => handleFilterChange(catObj.value)}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                                            activeFilter === catObj.value
                                                ? "bg-[#6f63ff] text-white shadow-sm"
                                                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                        }`}
                                    >
                                        {catObj.label}
                                    </button>
                                ))}
                            </div>

                            {moreStyles.length > 0 && (
                                <div className="relative shrink-0" ref={moreRef}>
                                    <button
                                        type="button"
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowMoreOpen(v => !v);
                                        }}
                                        className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                                            moreStyles.some(c => c.value === activeFilter)
                                                ? "bg-[#6f63ff] text-white border-[#6f63ff] shadow-sm"
                                                : "bg-white text-gray-500 border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                        }`}
                                    >
                                        More <ChevronDown size={11} className={`transition-transform ${showMoreOpen ? "rotate-180" : ""}`} />
                                    </button>
                                    {showMoreOpen && (
                                        <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] py-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                                            {moreStyles.map(catObj => (
                                                <button
                                                    key={catObj.value}
                                                    type="button"
                                                    onClick={() => { handleFilterChange(catObj.value); setShowMoreOpen(false); }}
                                                    className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                                                        activeFilter === catObj.value
                                                            ? "text-[#6f63ff] bg-indigo-50"
                                                            : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                                                    }`}
                                                >
                                                    {catObj.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-600 rounded-2xl px-5 py-4 mb-6 text-sm">
                        <AlertCircle size={18} className="shrink-0" />
                        <span>{error}</span>
                        <button
                            onClick={() => fetchArtists(1, activeFilter, search)}
                            className="ml-auto text-xs font-bold underline hover:no-underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Loading State (initial) */}
                {loading && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {[...Array(10)].map((_, i) => (
                            <div key={i} className="bg-white rounded-3xl p-6 flex flex-col items-center animate-pulse">
                                <div className="h-20 w-20 rounded-full bg-gray-200 mb-4" />
                                <div className="h-3.5 w-24 bg-gray-200 rounded mb-2" />
                                <div className="h-2.5 w-16 bg-gray-100 rounded mb-5" />
                                <div className="grid grid-cols-3 gap-2 w-full mb-4">
                                    {[0,1,2].map(j => <div key={j} className="aspect-square rounded-xl bg-gray-100" />)}
                                </div>
                                <div className="h-8 w-full bg-gray-100 rounded-2xl" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && artists.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                            <Users size={28} className="text-[#6f63ff]" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 mb-2">No artists found</h3>
                        <p className="text-sm text-gray-400 mb-6 max-w-xs">
                            {search
                                ? `No results for "${search}". Try a different search term.`
                                : `No artists in this category yet.`}
                        </p>
                        <button
                            onClick={() => { setSearchInput(""); setSearch(""); handleFilterChange("All"); }}
                            className="px-6 py-2.5 bg-[#6f63ff] text-white rounded-xl text-sm font-bold hover:bg-[#5a45d1] transition-colors"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Artists Grid */}
                {!loading && !error && artists.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {artists.map((artist, index) => (
                            <div
                                key={artist.id || index}
                                className="bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.10)] hover:-translate-y-1 transition-all duration-300 flex flex-col group cursor-pointer"
                                onClick={() => navigate(`/profile/${artist.username}`)}
                            >
                                <div className="pt-8 pb-6 px-6 flex flex-col items-center flex-1">
                                    <div className="relative mb-4">
                                        <div className="absolute inset-0 rounded-full border-4 border-indigo-50 -m-1" />
                                        <div className="h-20 w-20 rounded-full overflow-hidden border-4 border-white shadow-sm">
                                            {artist.image ? (
                                                <img src={getImageUrl(artist.image)} alt={artist.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-bold text-xl">
                                                    {artist.name?.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <h3 className="text-[15px] font-bold text-gray-900 mb-0.5 text-center truncate w-full">{artist.name}</h3>
                                    {artist.followers_count !== undefined && (
                                        <p className="text-[11px] text-gray-400 mb-1">{artist.followers_count.toLocaleString()} followers</p>
                                    )}
                                    <p className="text-[10px] font-bold text-[#6f63ff] tracking-widest uppercase mb-5 opacity-70">
                                        {t("user.sketchify_suggested")}
                                    </p>

                                    {/* Works Preview */}
                                    <div className="grid grid-cols-3 gap-2 w-full mb-5">
                                        {[0, 1, 2].map(i => (
                                            <div key={i} className="aspect-square rounded-xl bg-gray-50 overflow-hidden">
                                                {artist.latest_works?.[i] ? (
                                                    <img
                                                        src={getImageUrl(artist.latest_works[i])}
                                                        alt="work"
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-200 italic text-[9px]">
                                                        {t("artists.no_work")}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Follow Button */}
                                    <div className="w-full mt-auto" onClick={e => e.stopPropagation()}>
                                        <FollowButton
                                            userId={artist.id}
                                            initialFollowing={artist.is_following}
                                            className="w-full rounded-2xl py-2.5 text-sm font-bold tracking-wide !bg-indigo-50 !text-indigo-600 hover:!bg-indigo-600 hover:!text-white transition-all"
                                            showIcon={false}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Load More */}
                {hasMore && !loading && !error && (
                    <div className="mt-10 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            disabled={loadingMore}
                            className="bg-indigo-50 text-[#6f63ff] font-bold py-3 px-8 rounded-xl flex items-center gap-2 hover:bg-[#6f63ff] hover:text-white transition-all duration-300 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loadingMore ? (
                                <><Loader2 size={16} className="animate-spin" /> Loading...</>
                            ) : (
                                <>{t("artists.show_more")} <ChevronDown size={16} /></>
                            )}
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

export default Artists;
