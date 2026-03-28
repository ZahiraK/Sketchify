import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../api/axios";
import { getImageUrl } from "../utils/imageUrl";
import { logout } from "../features/authSlice";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FollowButton from "../components/FollowButton";

/* --- ICONS --- */
const ChevronDownIcon = () => (
    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    </svg>
);

const FilterIcon = () => (
    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
);

const Artists = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const { user } = useSelector((state) => state.auth);
    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    // Read category from URL if present
    const initialCategory = searchParams.get("category") || "All Artists";
    const [activeFilter, setActiveFilter] = useState(initialCategory);

    const categories = ["All Artists", "Pencil Sketching", "Watercolor", "Digital Art", "Oil Painting"];

    useEffect(() => {
        const catFromUrl = searchParams.get("category");
        if (catFromUrl && categories.includes(catFromUrl)) {
            setActiveFilter(catFromUrl);
        }
    }, [searchParams]);

    useEffect(() => {
        fetchArtists(1, activeFilter);
    }, [activeFilter]);

    const fetchArtists = async (pageNum, category) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/artists", {
                params: {
                    page: pageNum,
                    category: category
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
            console.error("Error fetching artists:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        fetchArtists(page + 1, activeFilter);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Breadcrumbs */}
                <nav className="flex items-center text-xs text-gray-400 mb-6">
                    <Link to="/explore" className="hover:text-gray-600">Explore</Link>
                    <span className="mx-2">›</span>
                    <span className="text-[#6f63ff] font-medium">Artists</span>
                </nav>

                {/* Hero Title */}
                <div className="mb-10">
                    <h1 className="text-5xl font-bold text-gray-900 mb-3 tracking-tight">Discover All Artists</h1>
                    <p className="text-lg text-gray-400 font-normal">Browse through 1,248 professional creators on Sketchify</p>
                </div>

                {/* Filters */}
                <div className="flex items-center justify-between mb-8 overflow-x-auto no-scrollbar pb-2 gap-4">
                    <div className="flex items-center gap-3">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveFilter(cat)}
                                className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
                                    activeFilter === cat
                                        ? "bg-[#6f63ff] text-white shadow-[#6f63ff]/20"
                                        : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    <button className="flex items-center bg-white border border-gray-100 px-5 py-2.5 rounded-full text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap">
                        <FilterIcon />
                        More Filters
                    </button>
                </div>

                {/* Artists Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {artists.map((artist, index) => (
                        <div key={artist.id || index} className="bg-white rounded-3xl overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col group">
                            <div className="pt-10 pb-6 px-6 flex flex-col items-center flex-1">
                                {/* Avatar with Ring */}
                                <div className="relative mb-4">
                                    <div className="absolute inset-0 rounded-full border-4 border-pink-100 -m-1" />
                                    <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-white shadow-sm">
                                        {artist.image ? (
                                            <img src={getImageUrl(artist.image)} alt={artist.name} className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="h-full w-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-bold text-2xl">
                                                {artist.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-1">{artist.name}</h3>
                                <p className="text-[10px] font-bold text-[#6f63ff] tracking-widest uppercase mb-6 opacity-70">
                                    SKETCHIFY SUGGESTED
                                </p>

                                {/* Works Preview */}
                                <div className="grid grid-cols-3 gap-2 w-full mb-6">
                                    {[0, 1, 2].map(i => (
                                        <div key={i} className="aspect-square rounded-xl bg-gray-50 overflow-hidden">
                                            {artist.latest_works && artist.latest_works[i] ? (
                                                <img 
                                                    src={getImageUrl(artist.latest_works[i])} 
                                                    alt="work" 
                                                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" 
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-200 italic text-[10px]">
                                                    No work
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Follow Button */}
                                <div className="w-full mt-auto">
                                    <FollowButton 
                                        userId={artist.id} 
                                        initialFollowing={artist.is_following}
                                        className="w-full rounded-2xl py-3 text-sm font-bold tracking-wide !bg-indigo-50 !text-indigo-600 hover:!bg-indigo-600 hover:!text-white"
                                        showIcon={false}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Show More */}
                {hasMore && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-[#6f63ff10] text-[#6f63ff] font-bold py-4 px-10 rounded-2xl flex items-center hover:bg-[#6f63ff] hover:text-white transition-all duration-300"
                        >
                            {loading ? "Loading..." : "Show More Artists"}
                            {!loading && <ChevronDownIcon />}
                        </button>
                    </div>
                )}

                {loading && artists.length === 0 && (
                    <div className="text-center py-20 text-gray-400">Loading fine creators...</div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default Artists;
