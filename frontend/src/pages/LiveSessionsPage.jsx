import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../api/axios";
import { getImageUrl } from "../utils/imageUrl";
import Header from "../components/Header";
import Footer from "../components/Footer";

const LiveSessionsPage = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    // Filters
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All"); // All, live, upcoming
    const [activeTag, setActiveTag] = useState("All");

    const tags = ["All", "Pencil", "Watercolor", "Pen", "Digital", "Oil", "Acrylic"];
    const statusOptions = ["All", "live", "scheduled"];

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchSessions(1, search, status, activeTag);
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [search, status, activeTag]);

    const fetchSessions = async (pageNum, s, st, t) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get("/live-sessions", {
                params: {
                    page: pageNum,
                    search: s,
                    status: st,
                    tag: t
                }
            });
            if (response.data.success) {
                if (pageNum === 1) {
                    setSessions(response.data.data);
                } else {
                    setSessions(prev => [...prev, ...response.data.data]);
                }
                setHasMore(response.data.meta.current_page < response.data.meta.last_page);
                setPage(pageNum);
            }
        } catch (error) {
            console.error("Error fetching sessions:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        fetchSessions(page + 1, search, status, activeTag);
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Breadcrumbs */}
                <nav className="flex items-center text-xs text-gray-400 mb-6 font-medium uppercase tracking-wider">
                    <Link to="/user" className="hover:text-gray-900 transition-colors">Home</Link>
                    <span className="mx-2 text-gray-300">/</span>
                    <span className="text-[#6f63ff]">Live Sessions</span>
                </nav>

                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Interactive <span className="text-[#6f63ff]">Live Sessions</span></h1>
                        <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">Join world-class artists in real-time. Learn techniques, ask questions, and create together.</p>
                    </div>
                    
                    {/* Status Toggle */}
                    <div className="flex gap-2 p-1 bg-white rounded-2xl border border-gray-100 shadow-sm w-fit">
                        {statusOptions.map(opt => (
                            <button
                                key={opt}
                                onClick={() => setStatus(opt)}
                                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                                    status === opt 
                                        ? "bg-[#6f63ff] text-white shadow-lg shadow-indigo-200" 
                                        : "text-gray-400 hover:text-gray-600"
                                }`}
                            >
                                {opt === 'live' ? '● Live Now' : opt}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filters Section */}
                <div className="bg-white rounded-[40px] p-8 shadow-sm border border-gray-100 mb-12">
                    <div className="relative mb-8">
                        <input
                            type="text"
                            placeholder="Search by session title or artist name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-14 pr-6 py-5 rounded-3xl bg-gray-50 border-none focus:ring-2 focus:ring-[#6f63ff] font-medium text-lg transition-all"
                        />
                        <svg className="w-7 h-7 absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                        <span className="text-xs font-black text-gray-300 uppercase tracking-widest mr-2 whitespace-nowrap">Filter by Technique:</span>
                        {tags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => setActiveTag(tag)}
                                className={`px-6 py-3 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
                                    activeTag === tag
                                        ? "bg-[#6f63ff] text-white shadow-lg shadow-indigo-100"
                                        : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                                }`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sessions Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {sessions.map((session, index) => (
                        <div 
                            key={session.id || index} 
                            onClick={() => navigate(`/live/${session.id}`)}
                            className="group cursor-pointer bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 border border-transparent hover:border-indigo-50"
                        >
                            <div className="relative aspect-video overflow-hidden">
                                <img
                                    src={getImageUrl(session.image) || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800"}
                                    alt={session.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s]"
                                />
                                
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                                
                                {session.status === 'live' && (
                                    <div className="absolute top-4 left-4">
                                        <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse">
                                            <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                                            LIVE NOW
                                        </div>
                                    </div>
                                )}

                                <div className="absolute bottom-4 left-4 right-4 text-white">
                                    <h3 className="text-xl font-black mb-1 line-clamp-1 group-hover:text-[#BAB3FF] transition-colors">{session.title}</h3>
                                    <p className="text-xs font-bold text-gray-300">With {session.artist}</p>
                                </div>
                            </div>

                            <div className="p-6 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Status</span>
                                    <span className={`text-xs font-black uppercase tracking-widest ${session.status === 'live' ? 'text-red-500' : 'text-[#6f63ff]'}`}>
                                        {session.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            // Handle save logic
                                        }}
                                        className="text-gray-300 hover:text-[#6f63ff] transition-colors p-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                        </svg>
                                    </button>
                                    <button className="bg-gray-50 p-3 rounded-2xl group-hover:bg-[#6f63ff] group-hover:text-white transition-colors">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-24 flex flex-col items-center gap-6">
                        <div className="relative h-16 w-16">
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-50"></div>
                            <div className="absolute inset-0 rounded-full border-4 border-t-[#6f63ff] animate-spin"></div>
                        </div>
                        <p className="text-gray-400 font-bold tracking-widest uppercase text-xs">Syncing with our global studios...</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && sessions.length === 0 && (
                    <div className="text-center py-32 bg-white rounded-[60px] border-2 border-dashed border-gray-100">
                        <div className="bg-indigo-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                            <svg className="w-12 h-12 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">No Sessions Found</h3>
                        <p className="text-gray-400 font-bold">Try adjusting your filters or checking back later for new broadcastings.</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-20 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-black text-white font-black py-5 px-14 rounded-3xl flex items-center gap-4 hover:bg-[#6f63ff] hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl shadow-indigo-100"
                        >
                            Explore More Sessions
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

export default LiveSessionsPage;
