import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const SketchbooksByTechnique = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    
    const [sketchbooks, setSketchbooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    const techniqueParam = searchParams.get("technique") || "All";
    
    // Map technique keys to display names
    const techniqueNames = {
        pencil: t("artists.pencil") || "Pencil",
        watercolor: t("artists.watercolor") || "Watercolor",
        pen: t("artists.pen") || "Pen",
        digital: t("artists.digital") || "Digital",
        oil: t("artists.oil") || "Oil",
        acrylic: t("artists.acrylic") || "Acrylic",
    };
    
    const currentTechnique = techniqueNames[techniqueParam.toLowerCase()] || techniqueParam;

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchSketchbooks(1, techniqueParam);
    }, [techniqueParam]);

    const fetchSketchbooks = async (pageNum, technique) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/sketchbooks/by-technique", {
                params: {
                    page: pageNum,
                    technique: technique === "All" ? null : technique
                }
            });
            if (response.data.success) {
                if (pageNum === 1) {
                    setSketchbooks(response.data.data);
                } else {
                    setSketchbooks(prev => [...prev, ...response.data.data]);
                }
                setHasMore(response.data.meta.current_page < response.data.meta.last_page);
                setPage(pageNum);
            }
        } catch (error) {
            console.error("Error fetching sketchbooks:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        fetchSketchbooks(page + 1, techniqueParam);
    };

    const handleSketchbookClick = (sketchbookId) => {
        navigate(`/sketchbook/${sketchbookId}`);
    };

    const handleLikeToggle = async (sketchbookId) => {
        try {
            const response = await axiosInstance.post(`/sketchbooks/${sketchbookId}/like`);
            if (response.status === 200) {
                setSketchbooks(prev => prev.map(sb => 
                    sb.id === sketchbookId ? { ...sb, is_liked: response.data.liked } : sb
                ));
                if (response.data.liked) {
                    toast.success(t("user.saved_library") || "Added to library");
                } else {
                    toast.success(t("user.removed_library") || "Removed from library");
                }
            }
        } catch (error) {
            console.error("Error toggling like:", error);
            toast.error("Failed to update library");
        }
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                

                {/* Title */}
                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
                        {currentTechnique} <span className="text-[#6f63ff]">{t("common.sketchbooks") || "Sketchbooks"}</span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">
                        {t("techniques.sketchbooks_desc", { technique: currentTechnique }) || 
                         `Explore sketchbooks created using ${currentTechnique} technique.`}
                    </p>
                </div>

                {/* Sketchbooks Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {sketchbooks.map((sketchbook, index) => (
                        <div 
                            key={sketchbook.id || index}
                            className="group cursor-pointer bg-white rounded-[32px] p-4 shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-50"
                            onClick={() => handleSketchbookClick(sketchbook.id)}
                        >
                            <div className="relative aspect-square rounded-[24px] overflow-hidden mb-5">
                                <img
                                    src={getImageUrl(sketchbook.cover_image) || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"}
                                    alt={sketchbook.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                
                                {/* Save Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleLikeToggle(sketchbook.id);
                                    }}
                                    className={`absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                                        sketchbook.is_liked ? "text-[#6f63ff]" : "text-gray-400 hover:text-[#6f63ff]"
                                    }`}
                                >
                                    <svg className="w-5 h-5" fill={sketchbook.is_liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                    </svg>
                                </button>
                            </div>

                            <div className="px-1 pb-2">
                                <h3 className="text-lg font-bold text-gray-900 mb-1 truncate leading-tight">
                                    {sketchbook.title}
                                </h3>
                                
                                {/* Artist Info */}
                                <div className="flex items-center gap-2">
                                    {sketchbook.artist_avatar && (
                                        <img
                                            src={getImageUrl(sketchbook.artist_avatar)}
                                            alt={sketchbook.artist}
                                            className="w-6 h-6 rounded-full object-cover"
                                        />
                                    )}
                                    <p className="text-xs font-medium text-gray-400">
                                        {t("search.by") || "By"} {sketchbook.artist}
                                    </p>
                                </div>

                                {/* Technique Tags */}
                                {sketchbook.technique_tags && sketchbook.technique_tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {sketchbook.technique_tags.slice(0, 3).map((tag, i) => (
                                            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase rounded-lg">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-20 flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]"></div>
                        <p className="text-gray-400 font-bold text-sm">
                            {t("user.searching_inspiration") || "Searching your archives..."}
                        </p>
                    </div>
                )}

                {/* No Results */}
                {!loading && sketchbooks.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[40px] border border-gray-100">
                        <p className="text-gray-400 font-bold">
                            {t("techniques.no_sketchbooks") || "No sketchbooks found with this technique."}
                        </p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-white text-[#6f63ff] border border-gray-100 font-black py-4 px-12 rounded-2xl flex items-center gap-3 hover:bg-[#6f63ff] hover:text-white hover:border-[#6f63ff] transition-all duration-300 shadow-sm"
                        >
                            {t("user.view_older") || "View More"}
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

export default SketchbooksByTechnique;
