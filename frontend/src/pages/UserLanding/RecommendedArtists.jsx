import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FollowButton from "../../components/UserLanding/FollowButton";

const RecommendedArtists = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [activeTag, setActiveTag] = useState("All");
    const [activeStyle, setActiveStyle] = useState("All");
    const [showStyleDropdown, setShowStyleDropdown] = useState(false);
    const [showMediumDropdown, setShowMediumDropdown] = useState(false);

    // Art Styles filter options - matching database values
    const styleOptions = [
        { key: "All", label: "All Styles" },
        { key: "Pencil Sketching", label: "Pencil Sketching" },
        { key: "Watercolor", label: "Watercolor" },
        { key: "Digital Art", label: "Digital Art" },
        { key: "Oil Painting", label: "Oil Painting" }
    ];

    // Mediums/Techniques filter options
    const mediumOptions = [
        { key: "All", label: t("artists.all") || "All Mediums" },
        { key: "Pencil", label: t("artists.pencil") || "Pencil" },
        { key: "Watercolor", label: t("artists.watercolor") || "Watercolor" },
        { key: "Pen", label: t("artists.pen") || "Pen" },
        { key: "Digital", label: t("artists.digital") || "Digital" },
        { key: "Oil", label: t("artists.oil") || "Oil" },
        { key: "Acrylic", label: t("artists.acrylic") || "Acrylic" }
    ];

    useEffect(() => {
        fetchRecommended(1, activeTag, activeStyle);
    }, [activeTag, activeStyle]);

    const fetchRecommended = async (pageNum, tag, style) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/artists", {
                params: {
                    page: pageNum,
                    personalized: pageNum === 1 && tag === "All" && style === "All" ? 1 : undefined,
                    tag: tag !== "All" ? tag : undefined,
                    art_style: style !== "All" ? style : undefined,
                }
            });
            if (response.data.success) {
                if (pageNum === 1) {
                    setArtists(response.data.data);
                } else {
                    setArtists(prev => [...prev, ...response.data.data]);
                }
                setHasMore(response.data.meta.current_page < response.data.meta.last_page);
                setPage(pageNum);
            }
        } catch (error) {
            console.error("Error fetching recommended artists:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        fetchRecommended(page + 1, activeTag, activeStyle);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                {/* Breadcrumbs */}
                

                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">{t("user.recommended_title") || "Artists Recommended"} <span className="text-[#6f63ff]">{t("user.recommended_accent") || "for You"}</span></h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">{t("user.recommended_desc") || "Discover talented creators whose styles match your artistic interests. Follow them to see their latest updates in your feed."}</p>
                </div>

                {/* Filter Section - Style & Mediums */}
                <div className="mb-12 flex flex-wrap items-center gap-6">
                    {/* Style Dropdown */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">{t("artists.style") || "Style"}</label>
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowStyleDropdown(!showStyleDropdown);
                                    setShowMediumDropdown(false);
                                }}
                                className="px-5 py-3 pr-10 rounded-2xl text-sm font-semibold bg-white text-gray-800 border-2 border-gray-100 hover:border-[#6f63ff] focus:border-[#6f63ff] focus:ring-4 focus:ring-[#6f63ff]/10 outline-none transition-all cursor-pointer min-w-[160px] shadow-sm flex items-center justify-between"
                            >
                                {styleOptions.find(s => s.key === activeStyle)?.label}
                                <svg className="w-5 h-5 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showStyleDropdown && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                                    {styleOptions.map(style => (
                                        <button
                                            key={style.key}
                                            onClick={() => {
                                                setActiveStyle(style.key);
                                                setShowStyleDropdown(false);
                                            }}
                                            className={`w-full px-5 py-3 text-left text-sm font-medium transition-colors hover:bg-[#6f63ff] hover:text-white ${
                                                activeStyle === style.key ? "bg-[#6f63ff] text-white" : "text-gray-700"
                                            }`}
                                        >
                                            {style.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Mediums Dropdown */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">{t("artists.mediums") || "Mediums"}</label>
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowMediumDropdown(!showMediumDropdown);
                                    setShowStyleDropdown(false);
                                }}
                                className="px-5 py-3 pr-10 rounded-2xl text-sm font-semibold bg-white text-gray-800 border-2 border-gray-100 hover:border-[#6f63ff] focus:border-[#6f63ff] focus:ring-4 focus:ring-[#6f63ff]/10 outline-none transition-all cursor-pointer min-w-[160px] shadow-sm flex items-center justify-between"
                            >
                                {mediumOptions.find(m => m.key === activeTag)?.label}
                                <svg className="w-5 h-5 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showMediumDropdown && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                                    {mediumOptions.map(medium => (
                                        <button
                                            key={medium.key}
                                            onClick={() => {
                                                setActiveTag(medium.key);
                                                setShowMediumDropdown(false);
                                            }}
                                            className={`w-full px-5 py-3 text-left text-sm font-medium transition-colors hover:bg-[#6f63ff] hover:text-white ${
                                                activeTag === medium.key ? "bg-[#6f63ff] text-white" : "text-gray-700"
                                            }`}
                                        >
                                            {medium.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Artists Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {artists.map((artist, index) => (
                        <div 
                            key={artist.id || index} 
                            className="group relative rounded-[32px] bg-[#6f63ff] p-8 text-center text-white shadow-2xl shadow-[#6f63ff]/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-[#6f63ff]/40"
                        >
                            
                            <div 
                              className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/20 shadow-xl group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                              onClick={() => {
                                  if (artist.username) {
                                      navigate(`/profile/${artist.username}`);
                                  } else {
                                      console.warn("Artist username missing for ID:", artist.id);
                                  }
                              }}
                            >
                                {artist.image ? (
                                    <img
                                        src={getImageUrl(artist.image)}
                                        alt={artist.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full bg-indigo-400 flex items-center justify-center text-white text-3xl font-black">
                                        {artist.name?.charAt(0) || artist.username?.charAt(0)}
                                    </div>
                                )}
                            </div>

                            <h3 className="text-xl font-black tracking-tight mb-1 group-hover:text-white/90 transition-colors">{artist.name}</h3>
                            <p className="mb-8 text-[10px] font-black text-white/60 uppercase tracking-[2px]">
                                {artist.art_style || t("user.recommended_default_artist") || "Sketchify Artist"}
                            </p>

                            <FollowButton
                                userId={artist.id}
                                initialFollowing={artist.is_following}
                                size="md"
                                showIcon={false}
                                className="w-full rounded-2xl bg-white py-4 text-sm font-black text-[#6f63ff] hover:bg-gray-50 shadow-lg transition-all active:scale-95 cursor-pointer"
                            />
                        </div>
                    ))}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-20 flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]"></div>
                        <p className="text-gray-400 font-bold text-sm">{t("user.recommended_loading") || "Searching for your next inspiration..."}</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && artists.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                        <p className="text-gray-400 font-bold">{t("user.recommended_no_results") || "No artists found with this tag. Try another one!"}</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-white text-[#6f63ff] border border-gray-100 font-black py-4 px-12 rounded-2xl flex items-center gap-3 hover:bg-[#6f63ff] hover:text-white hover:border-[#6f63ff] transition-all duration-300 shadow-sm"
                        >
                            {t("user.recommended_explore_more") || "Explore More Artists"}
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

export default RecommendedArtists;
