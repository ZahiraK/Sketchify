import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../api/axios";
import { getImageUrl } from "../utils/imageUrl";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FollowButton from "../components/FollowButton";

const RecommendedArtists = () => {
    const navigate = useNavigate();
    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [activeTag, setActiveTag] = useState("All");

    const tags = ["All", "Pencil", "Watercolor", "Pen", "Digital", "Oil", "Acrylic"];

    useEffect(() => {
        fetchRecommended(1, activeTag);
    }, [activeTag]);

    const fetchRecommended = async (pageNum, tag) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/artists", {
                params: {
                    page: pageNum,
                    tag: tag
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
        fetchRecommended(page + 1, activeTag);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Breadcrumbs */}
                <nav className="flex items-center text-xs text-gray-400 mb-6 font-medium uppercase tracking-wider">
                    <Link to="/user" className="hover:text-gray-900 transition-colors">Home</Link>
                    <span className="mx-2 text-gray-300">/</span>
                    <span className="text-[#6f63ff]">Recommended</span>
                </nav>

                <div className="mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Artists Recommended <span className="text-[#6f63ff]">for You</span></h1>
                    <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">Discover talented creators whose styles match your artistic interests. Follow them to see their latest updates in your feed.</p>
                </div>

                {/* Tag Filters */}
                <div className="mb-12 overflow-x-auto no-scrollbar py-2">
                    <div className="flex items-center gap-3">
                        {tags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => setActiveTag(tag)}
                                className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                                    activeTag === tag
                                        ? "bg-[#6f63ff] text-white shadow-lg shadow-[#6f63ff]/30"
                                        : "bg-white text-gray-500 border border-gray-100 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                }`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Artists Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {artists.map((artist, index) => (
                        <div key={artist.id || index} className="group relative rounded-[32px] bg-[#6f63ff] p-8 text-center text-white shadow-2xl shadow-[#6f63ff]/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-[#6f63ff]/40">
                            
                            <div className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/20 shadow-xl group-hover:scale-105 transition-transform duration-500">
                                {artist.image ? (
                                    <img
                                        src={getImageUrl(artist.image)}
                                        alt={artist.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full bg-indigo-400 flex items-center justify-center text-white text-3xl font-black">
                                        {artist.name.charAt(0)}
                                    </div>
                                )}
                            </div>

                            <h3 className="text-xl font-black tracking-tight mb-1">{artist.name}</h3>
                            <p className="mb-8 text-[10px] font-black text-white/60 uppercase tracking-[2px]">
                                {artist.art_style || "Sketchify Artist"}
                            </p>

                            <FollowButton
                                userId={artist.id}
                                initialFollowing={artist.is_following}
                                size="md"
                                showIcon={false}
                                className="w-full rounded-2xl bg-white py-4 text-sm font-black text-[#6f63ff] hover:bg-gray-50 shadow-lg transition-all active:scale-95"
                            />
                        </div>
                    ))}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-20 flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]"></div>
                        <p className="text-gray-400 font-bold text-sm">Searching for your next inspiration...</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && artists.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                        <p className="text-gray-400 font-bold">No artists found with this tag. Try another one!</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-white text-[#6f63ff] border border-gray-100 font-black py-4 px-12 rounded-2xl flex items-center gap-3 hover:bg-[#6f63ff] hover:text-white hover:border-[#6f63ff] transition-all duration-300 shadow-sm"
                        >
                            Explore More Artists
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
