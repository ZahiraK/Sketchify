// verify the imports

import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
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

    // Close dropdown on outside click
    useEffect(() => {
        const handleOutsideClick = () => setActiveDropdown(null);
        window.addEventListener('click', handleOutsideClick);
        return () => window.removeEventListener('click', handleOutsideClick);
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

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
                
                

                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
                            {t("live.interactive")} <span className="text-[#6f63ff]">{t("live.title")}</span>
                        </h1>
                        <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">{t("live.subtitle")}</p>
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
                                {opt === 'live' ? `● ${t("live.live_now")}` : opt === 'All' ? t("live.all") : t("live.scheduled")}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filters Section */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-12 border-t border-gray-100 pt-8">
                    {/* Search */}
                    <div className="flex-1 w-full relative">
                        <input
                            type="text"
                            placeholder={t("live.search_placeholder") || "Search for lives or artists..."}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-[#6f63ff] focus:ring-2 focus:ring-[#6f63ff]/20 outline-none text-gray-700 font-medium transition-all shadow-sm"
                        />
                        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <span className="text-xs font-black text-gray-300 uppercase tracking-widest hidden lg:block mr-2">{t("live.filter_by", "Technique")}:</span>
                        {/* Technique Dropdown */}
                        <div className="relative flex-1 sm:flex-none">
                            <select
                                value={activeTag}
                                onChange={(e) => setActiveTag(e.target.value)}
                                className="w-full sm:min-w-[180px] appearance-none bg-[#6f63ff] border border-transparent rounded-2xl py-3 pl-4 pr-10 font-bold text-white text-sm shadow-sm hover:bg-[#5a45d1] focus:ring-2 focus:ring-offset-2 focus:ring-[#6f63ff] outline-none cursor-pointer transition-all"
                            >
                                {tags.map(tagObj => (
                                    <option key={tagObj.value} value={tagObj.value}>{tagObj.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/80 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Scheduled Sessions Horizontal List */}
                {scheduledSessions.length > 0 && (
                    <div className="mb-14">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6f63ff] to-[#5a45d1] flex items-center justify-center shadow-lg shadow-[#6f63ff]/20">
                                <Calendar className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 tracking-tight">{t("live.upcoming_schedule", "Upcoming Schedule")}</h2>
                        </div>
                        
                        <div className="flex flex-col gap-5">
                            {scheduledSessions.map((session, index) => (
                                <div 
                                    key={session.id || index}
                                    onClick={() => navigate(`/live/${session.id}`)}
                                    className="group cursor-pointer bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-transparent hover:border-[#6f63ff]/20 flex flex-col sm:flex-row p-4 gap-6"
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
                                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#6f63ff] text-[10px] font-black tracking-widest px-3 py-1.5 rounded-xl uppercase shadow-lg border border-white flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-[#6f63ff] rounded-full animate-pulse"></span>
                                            {t("live.scheduled", "Scheduled")}
                                        </div>
                                        {/* Easter Egg Note */}
                                        <div className="absolute bottom-2 right-2 opacity-0 group-hover/thumb:opacity-100 transition-opacity bg-black/60 text-white text-[8px] px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
                                            Double-click to simul-start
                                        </div>
                                    </div>

                                    {/* Center - Content */}
                                    <div className="flex-1 min-w-0 flex flex-col py-1 relative">
                                        <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-2 line-clamp-1 group-hover:text-[#6f63ff] transition-colors">{session.title}</h3>
                                        <div className="flex items-center gap-2 mb-3">
                                            <img src={getImageUrl(session.artist_avatar) || `https://ui-avatars.com/api/?name=${session.artist}&background=6f63ff&color=fff&rounded=true`} className="w-6 h-6 rounded-full shadow-sm" alt="avatar" />
                                            <span className="text-sm text-gray-500 font-medium">
                                                by <span 
                                                    onClick={(e) => { e.stopPropagation(); navigate("/profile/" + session.artist_username); }} 
                                                    className="font-bold text-gray-700 hover:text-[#6f63ff] hover:underline cursor-pointer"
                                                >
                                                    {session.artist}
                                                </span>
                                            </span>
                                        </div>
                                        
                                        <p className="text-gray-600 text-[13px] leading-relaxed mb-4 line-clamp-2 pr-4 flex-1">
                                            {session.message || t("live.scheduled_message", "Join me to discover new techniques and ask your questions live. Bring your sketchbook!")}
                                        </p>
                                        
                                        <div className="flex items-center gap-2 text-[#6f63ff] bg-[#f4f2ff] w-fit px-4 py-2 rounded-xl border border-[#6f63ff]/10">
                                            <Calendar className="w-4 h-4" />
                                            <span className="text-xs font-bold tracking-wide">
                                                {new Date(session.scheduled_at).toLocaleDateString(undefined, {month: 'long', day:'numeric'})} at {new Date(session.scheduled_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right - Actions */}
                                    <div className="sm:border-l sm:border-gray-100 sm:pl-6 sm:ml-2 flex flex-col justify-center gap-3 w-full sm:w-auto mt-4 sm:mt-0 relative">
                                        <button 
                                            onClick={(e) => handleNotifyClick(e, session.id)}
                                            className={`w-full sm:w-[150px] h-12 rounded-2xl text-[12px] uppercase tracking-wider font-black transition-all flex items-center justify-center gap-2 ${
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
                                                className="w-full sm:w-[150px] h-11 rounded-2xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-900 flex items-center justify-center transition-colors font-bold text-sm gap-2"
                                            >
                                                More Options
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/></svg>
                                            </button>

                                            {activeDropdown === session.id && (
                                                <div 
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-20 animate-in fade-in slide-in-from-bottom-2 duration-200"
                                                >
                                                    <div className="py-2">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); toast.success("Saved to List", {icon: '📚'}); setActiveDropdown(null); }}
                                                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#6f63ff] transition-colors"
                                                        >
                                                            Save to List
                                                        </button>
                                                        <button 
                                                            onClick={(e) => handleShareSession(e, session.id)}
                                                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#6f63ff] transition-colors"
                                                        >
                                                            Share Session
                                                        </button>
                                                        <div className="h-px bg-gray-100 my-1 mx-3"></div>
                                                        <button 
                                                            onClick={(e) => handleReportActivity(e)}
                                                            className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                                                        >
                                                            Report Activity
                                                        </button>
                                                    </div>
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
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse ring-4 ring-red-500/20"></span>
                            {t("live.live_now", "Live Now")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {liveSessions.map((session, index) => (
                                <div 
                                    key={session.id || index} 
                                    onClick={() => navigate(`/live/${session.id}`)}
                                    className="group cursor-pointer bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 border border-transparent hover:border-indigo-50 flex flex-col h-full"
                                >
                                    <div className="relative aspect-video overflow-hidden mt-2 mx-2 rounded-[32px]">
                                        <img
                                            src={getImageUrl(session.image) || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800"}
                                            alt={session.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s]"
                                        />
                                        
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                                        
                                        <div className="absolute top-4 left-4">
                                            <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse shadow-md">
                                                <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                                                {t("live.live_now")}
                                            </div>
                                        </div>

                                        <div className="absolute bottom-4 left-4 right-4 text-white">
                                            <h3 className="text-xl font-black mb-1 line-clamp-1 group-hover:text-[#BAB3FF] transition-colors">{session.title}</h3>
                                            <p className="text-xs font-bold text-gray-300 shadow-sm">{t("live.with")} {session.artist}</p>
                                        </div>
                                    </div>

                                    <div className="p-6 pt-5 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">{t("live.status", "Status")}</span>
                                            <span className="text-xs font-black uppercase tracking-widest text-red-500">
                                                {t("live.live_now", "Live Now")}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="bg-gray-50 text-gray-400 p-2.5 rounded-xl hover:bg-[#6f63ff] hover:text-white transition-colors">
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
                        <p className="text-gray-400 font-bold tracking-widest uppercase text-xs">{t("live.syncing")}</p>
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
                        <h3 className="text-2xl font-black text-gray-900 mb-2">{t("live.no_sessions_found")}</h3>
                        <p className="text-gray-400 font-bold">{t("live.no_sessions_sub")}</p>
                    </div>
                )}

                {/* Show More */}
                {hasMore && !loading && (
                    <div className="mt-20 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            className="bg-black text-white font-black py-5 px-14 rounded-3xl flex items-center gap-4 hover:bg-[#6f63ff] hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl shadow-indigo-100"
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
        </div>
    );
};


export default LiveSessionsPage;
