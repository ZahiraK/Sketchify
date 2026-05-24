// verify the imports

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, ChevronDown, Calendar, Bell, Check } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const LiveSessionsPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [activeTag, setActiveTag] = useState("All");
    const [notifiedSessions, setNotifiedSessions] = useState([]);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [showTagMoreOpen, setShowTagMoreOpen] = useState(false);
    const tagMoreRef = useRef(null);

    const VISIBLE_TAGS = 3;

    const pillClass = (active) =>
        `px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
            active
                ? "bg-[#6f63ff] text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
        }`;

    // Close tag "More" dropdown on outside click
    useEffect(() => {
        const handleTagOutside = (e) => {
            if (tagMoreRef.current && !tagMoreRef.current.contains(e.target)) {
                setShowTagMoreOpen(false);
            }
        };
        document.addEventListener("mousedown", handleTagOutside);
        return () => document.removeEventListener("mousedown", handleTagOutside);
    }, []);

    // Close session action dropdown on outside click
    useEffect(() => {
        const handleDropdownOutside = () => setActiveDropdown(null);
        window.addEventListener("click", handleDropdownOutside);
        return () => window.removeEventListener("click", handleDropdownOutside);
    }, []);

    const handleNotifyClick = async (e, sessionId) => {
        e.stopPropagation();
        try {
            const res = await axiosInstance.post(`/live-sessions/${sessionId}/notify`);
            if (res.data.action === 'added') {
                setNotifiedSessions(prev => [...prev, sessionId]);
                toast.success(t("live.notify_success", "Reminder set successfully!"));
            } else {
                setNotifiedSessions(prev => prev.filter(id => id !== sessionId));
                toast.success(t("live.notify_removed", "Reminder removed."));
            }
        } catch (error) {
            toast.error("Could not process reminder action");
        }
    };

    const handleMockStart = async (e, sessionId) => {
        e.stopPropagation();
        try {
            toast.loading(t("live.starting", "Starting Session..."), { id: 'mockStart' });
            await axiosInstance.post(`/live-sessions/${sessionId}/mock-start`);
            toast.success(t("live.started", "Session Live! Notifications dispatched."), { id: 'mockStart' });
            // Refresh sessions list silently
            fetchSessions(page, search, status, activeTag);
        } catch (error) {
            toast.error("Failed to mock start session", { id: 'mockStart' });
        }
    };

    const handleShareSession = (e, sessionId) => {
        e.stopPropagation();
        const url = `${window.location.origin}/live/${sessionId}`;
        navigator.clipboard.writeText(url)
            .then(() => toast.success(t("live.share_success", "Link copied to clipboard!"), { icon: '🔗' }))
            .catch(() => toast.error("Failed to copy link"));
        setActiveDropdown(null);
    };

    const handleReportActivity = (e) => {
        e.stopPropagation();
        toast.success(t("live.report_sent", "Report submitted to moderators."), { icon: '🛡️' });
        setActiveDropdown(null);
    };

    const tags = [
        { label: t("artists.all"), value: "All" },
        { label: t("artists.pencil"), value: "Pencil" },
        { label: t("artists.watercolor"), value: "Watercolor" },
        { label: t("artists.pen"), value: "Pen" },
        { label: t("artists.digital"), value: "Digital" },
        { label: t("artists.oil"), value: "Oil" },
        { label: t("artists.acrylic"), value: "Acrylic" }
    ];
    const allTag = tags[0];
    const techniqueTags = tags.slice(1);
    const visibleTags = techniqueTags.slice(0, VISIBLE_TAGS - 1);
    const moreTags = techniqueTags.slice(VISIBLE_TAGS - 1);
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
                params: { page: pageNum, search: s, status: st, tag: t }
            });
            if (response.data.success) {
                const fetchedSessions = response.data.data;
                const remindedIds = fetchedSessions.filter(session => session.is_reminded).map(session => session.id);
                setNotifiedSessions(prev => Array.from(new Set([...prev, ...remindedIds])));
                
                if (pageNum === 1) {
                    setSessions(fetchedSessions);
                } else {
                    setSessions(prev => [...prev, ...fetchedSessions]);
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

    const handleLoadMore = () => fetchSessions(page + 1, search, status, activeTag);

    const scheduledSessions = sessions.filter(s => s.status === 'scheduled');
    const liveSessions = sessions.filter(s => s.status === 'live');

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full">

                {/* Hero Title */}
                <div className="mb-8">
                    <h1 className="text-[34px] font-semibold tracking-tight text-gray-900 mb-2">
                        {t("live.interactive")} <span className="text-[#6f63ff]">{t("live.title")}</span>
                    </h1>
                    <p className="mt-2 text-sm text-gray-400 max-w-2xl">{t("live.subtitle")}</p>
                </div>

                {/* Search + Filters */}
                <div className="mb-6 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm overflow-visible">
                    <div className="flex items-center gap-3">
                        <div className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-[#F9FAFB] px-4 py-2 focus-within:border-[#6f63ff] transition-colors">
                            <Search size={14} className="text-gray-400 shrink-0" />
                            <input
                                type="text"
                                placeholder={t("live.search_placeholder") || "Search for live sessions..."}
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
                                {statusOptions.map((opt) => (
                                    <button
                                        key={opt}
                                        onClick={() => setStatus(opt)}
                                        className={pillClass(status === opt)}
                                    >
                                        {opt === "live"
                                            ? `● ${t("live.live_now")}`
                                            : opt === "All"
                                              ? t("live.all")
                                              : t("live.scheduled")}
                                    </button>
                                ))}

                                <span className="w-px h-5 bg-gray-200 shrink-0 mx-0.5" />

                                <button
                                    key={allTag.value}
                                    onClick={() => setActiveTag(allTag.value)}
                                    className={pillClass(activeTag === allTag.value)}
                                >
                                    {allTag.label}
                                </button>
                                {visibleTags.map((tagObj) => (
                                    <button
                                        key={tagObj.value}
                                        onClick={() => setActiveTag(tagObj.value)}
                                        className={pillClass(activeTag === tagObj.value)}
                                    >
                                        {tagObj.label}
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
                                            moreTags.some((c) => c.value === activeTag)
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
                                            {moreTags.map((tagObj) => (
                                                <button
                                                    key={tagObj.value}
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveTag(tagObj.value);
                                                        setShowTagMoreOpen(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                                                        activeTag === tagObj.value
                                                            ? "text-[#6f63ff] bg-indigo-50"
                                                            : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                                                    }`}
                                                >
                                                    {tagObj.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Scheduled Sessions Horizontal List */}
                {scheduledSessions.length > 0 && (
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-6">
                            <Calendar size={16} className="text-[#6f63ff]" />
                            <h2 className="text-lg font-bold text-gray-900 tracking-tight">{t("live.upcoming_schedule", "Upcoming Schedule")}</h2>
                        </div>
                        
                        <div className="flex flex-col gap-5">
                            {scheduledSessions.map((session, index) => (
                                <div 
                                    key={session.id || index}
                                    onClick={() => navigate(`/live/${session.id}`)}
                                    className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.10)] hover:-translate-y-1 transition-all duration-300 border border-transparent hover:border-[#6f63ff]/10 flex flex-col sm:flex-row p-4 gap-5"
                                >
                                    {/* Left - Thumbnail */}
                                    <div 
                                        onDoubleClick={(e) => handleMockStart(e, session.id)}
                                        className="w-full sm:w-64 aspect-video relative rounded-2xl overflow-hidden shrink-0 shadow-sm group/thumb"
                                    >
                                        <img
                                            src={getImageUrl(session.image) || "https://images.unsplash.com/photo-1545641203-7d072a14e3b2?auto=format&fit=crop&q=80&w=400"}
                                            alt={session.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                                        <div className="absolute top-3 left-3 bg-[#f4f2ff] text-[#6f63ff] text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full uppercase flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-[#6f63ff] rounded-full"></span>
                                            {t("live.scheduled", "Scheduled")}
                                        </div>
                                        {/* Easter Egg Note */}
                                        <div className="absolute bottom-2 right-2 opacity-0 group-hover/thumb:opacity-100 transition-opacity bg-black/60 text-white text-[8px] px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
                                            Double-click to simul-start
                                        </div>
                                    </div>

                                    {/* Center - Content */}
                                    <div className="flex-1 min-w-0 flex flex-col py-1 relative">
                                        <h3 className="text-[15px] font-bold text-gray-900 mb-1.5 line-clamp-1 group-hover:text-[#6f63ff] transition-colors">{session.title}</h3>
                                        <div className="flex items-center gap-2 mb-2">
                                            <img src={getImageUrl(session.artist_avatar) || `https://ui-avatars.com/api/?name=${session.artist}&background=6f63ff&color=fff&rounded=true`} className="w-5 h-5 rounded-full shadow-sm" alt="avatar" />
                                            <span className="text-[11px] text-gray-400">
                                                by <span 
                                                    onClick={(e) => { e.stopPropagation(); navigate("/profile/" + session.artist_username); }} 
                                                    className="font-semibold text-gray-700 hover:text-[#6f63ff] hover:underline cursor-pointer"
                                                >
                                                    {session.artist}
                                                </span>
                                            </span>
                                        </div>
                                        
                                        <p className="text-[11px] text-gray-400 leading-relaxed mb-3 line-clamp-2 pr-4 flex-1">
                                            {session.message || t("live.scheduled_message", "Join me to discover new techniques and ask your questions live. Bring your sketchbook!")}
                                        </p>
                                        
                                        <div className="flex items-center gap-2 text-[#6f63ff] bg-[#f4f2ff] w-fit px-3 py-1.5 rounded-xl">
                                            <Calendar className="w-3.5 h-3.5" />
                                            <span className="text-[11px] font-semibold">
                                                {new Date(session.scheduled_at).toLocaleDateString(undefined, {month: 'long', day:'numeric'})} at {new Date(session.scheduled_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right - Actions */}
                                    <div className="sm:border-l sm:border-gray-100 sm:pl-6 sm:ml-2 flex flex-col justify-center gap-3 w-full sm:w-auto mt-4 sm:mt-0 relative">
                                        <button 
                                            onClick={(e) => handleNotifyClick(e, session.id)}
                                            className={`w-full sm:w-[140px] h-10 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                                notifiedSessions.includes(session.id)
                                                ? "bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20" 
                                                : "bg-[#f4f2ff] hover:bg-[#6f63ff] text-[#6f63ff] hover:text-white"
                                            }`}
                                        >
                                            {notifiedSessions.includes(session.id) ? (
                                                <><Check className="w-4 h-4" /> Reminder Set</>
                                            ) : (
                                                <><Bell className="w-4 h-4" /> Remind Me</>
                                            )}
                                        </button>
                                        
                                        <div className="relative">
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation(); 
                                                    setActiveDropdown(activeDropdown === session.id ? null : session.id);
                                                }}
                                                className={`w-full sm:w-[140px] flex items-center justify-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                                                    activeDropdown === session.id
                                                        ? "bg-[#6f63ff] text-white border-[#6f63ff] shadow-sm"
                                                        : "bg-white text-gray-500 border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                                                }`}
                                            >
                                                More
                                                <ChevronDown size={11} className={`transition-transform ${activeDropdown === session.id ? "rotate-180" : ""}`} />
                                            </button>

                                            {activeDropdown === session.id && (
                                                <div 
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-20 py-1.5"
                                                >
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); toast.success("Saved to List", {icon: '📚'}); setActiveDropdown(null); }}
                                                        className="w-full text-left px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff] transition-colors"
                                                    >
                                                        Save to List
                                                    </button>
                                                    <button 
                                                        onClick={(e) => handleShareSession(e, session.id)}
                                                        className="w-full text-left px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff] transition-colors"
                                                    >
                                                        Share Session
                                                    </button>
                                                    <div className="h-px bg-gray-100 my-1 mx-3" />
                                                    <button 
                                                        onClick={(e) => handleReportActivity(e)}
                                                        className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                                                    >
                                                        Report Activity
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Live Sessions Grid */}
                {liveSessions.length > 0 && (
                    <div className="mb-4">
                        <h2 className="text-lg font-bold text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                            {t("live.live_now", "Live Now")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {liveSessions.map((session, index) => (
                                <div 
                                    key={session.id || index} 
                                    onClick={() => navigate(`/live/${session.id}`)}
                                    className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.10)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                                >
                                    <div className="relative aspect-video overflow-hidden">
                                        <img
                                            src={getImageUrl(session.image) || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800"}
                                            alt={session.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                                        
                                        <div className="absolute top-3 left-3">
                                            <div className="bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                                                <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                                                {t("live.live_now")}
                                            </div>
                                        </div>

                                        <div className="absolute bottom-3 left-3 right-3 text-white">
                                            <h3 className="text-[15px] font-bold mb-0.5 line-clamp-1">{session.title}</h3>
                                            <p className="text-[11px] text-gray-300">{t("live.with")} {session.artist}</p>
                                        </div>
                                    </div>

                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">{t("live.status", "Status")}</span>
                                            <span className="text-[11px] font-bold text-red-500">
                                                {t("live.live_now", "Live Now")}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="bg-gray-50 text-gray-400 p-2 rounded-xl hover:bg-[#6f63ff] hover:text-white transition-colors">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-24 flex flex-col items-center gap-6">
                        <div className="relative h-16 w-16">
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-50"></div>
                            <div className="absolute inset-0 rounded-full border-4 border-t-[#6f63ff] animate-spin"></div>
                        </div>
                        <p className="text-gray-400 font-semibold tracking-wide text-xs">{t("live.syncing")}</p>
                    </div>
                )}

                {/* No Results */}
                {!loading && sessions.length === 0 && (
                    <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
                        <div className="bg-indigo-50 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 mb-2">{t("live.no_sessions_found")}</h3>
                        <p className="text-sm text-gray-400">{t("live.no_sessions_sub")}</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-10 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-indigo-50 text-[#6f63ff] font-bold py-3 px-8 rounded-xl flex items-center gap-2 hover:bg-[#6f63ff] hover:text-white transition-all duration-300 text-sm"
                        >
                            {t("live.explore_more")}
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                            </svg>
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


export default LiveSessionsPage;
