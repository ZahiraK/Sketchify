import React, { useState, useMemo, useEffect } from "react";
import useSmartTranslation from "../../hooks/useSmartTranslation";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FollowButton from "../../components/UserLanding/FollowButton";
// import SuggestedUsers from "../../components/UserLanding/SuggestedUsers";
import { logout } from "../../features/authSlice";
import landingService from "../../api/landingService";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { getImageUrl } from "../../utils/imageUrl";
import { formatRelativeTime, formatDate } from "../../utils/dateFormat";
import i18n from "../../i18n";
import { Heart, BookmarkPlus } from "lucide-react";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
const discoverCards = [
  {
    key: "pen",
    title: "artists.pen",
    image: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&h=400&fit=crop",
  },
  {
    key: "watercolor",
    title: "artists.watercolor",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&h=400&fit=crop",
  },
  {
    key: "pencil",
    title: "artists.pencil",
    image: "https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=600&h=400&fit=crop",
  },
];
function CheckIcon() {
  return (
    <svg className="h-6 w-6 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16m-7 6h7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}
/* ─── SECTION HEADER ────────────────────────────────────────────────────── */
function SectionHeader({ title, accent, subtitle, buttonLabel, onButtonClick, multiline = false }) {
  return (
    <div className="mb-8 flex items-center justify-between gap-4">
      <div>
        <h2 className={`font-semibold tracking-tight text-gray-900 ${multiline ? "text-[28px] leading-tight" : "text-[34px]"}`}>
          {title} {multiline ? <br /> : null}
          <span className="text-[#6f63ff]">{accent}</span>
        </h2>
        <p className="mt-2 text-sm text-gray-400">{subtitle}</p>
      </div>
      {buttonLabel && (
        <button
          onClick={onButtonClick}
          className="rounded-lg bg-[#6f63ff] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a45d1]"
        >
          {buttonLabel}
        </button>
      )}
    </div>
  );
}
/* ─── MAIN COMPONENT ────────────────────────────────────────────────────── */
const UserLanding = () => {
  const { t, currentLang, translateDynamicText } = useSmartTranslation();
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [billing, setBilling] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [landingData, setLandingData] = useState({
    continueWhereYouLeftOff: [],
    recommendedForUser: [],
    liveSessions: []
  });

  const [saveModalOpenFor, setSaveModalOpenFor] = useState(null);

  // State for translated dynamic content
  const [translatedData, setTranslatedData] = useState({
    continueWhereYouLeftOff: [],
    recommendedForUser: [],
    liveSessions: []
  });

  // ── Dynamic Translation Effect ─────────────────────────────────────────────
  useEffect(() => {
    const translateContent = async () => {
      if (currentLang === 'en') {
        setTranslatedData(landingData);
        return;
      }

      try {
        // Translate "Continue Where You Left Off" titles
        const translatedContinue = await Promise.all(
          landingData.continueWhereYouLeftOff.map(async (item) => ({
            ...item,
            title: await translateDynamicText(item.title)
          }))
        );

        // Translate "Live Sessions" titles
        const translatedLive = await Promise.all(
          landingData.liveSessions.map(async (item) => ({
            ...item,
            title: await translateDynamicText(item.title)
          }))
        );

        // Translate "Recommended Artists" names (if needed, though names usually don't translate)
        // But for consistency we can process them or just skip if they are names.
        
        setTranslatedData({
          ...landingData,
          continueWhereYouLeftOff: translatedContinue,
          liveSessions: translatedLive
        });
      } catch (err) {
        console.error("Failed to translate dynamic data:", err);
        setTranslatedData(landingData);
      }
    };

    translateContent();
  }, [landingData, currentLang, translateDynamicText]);
  const handleBecomeArtist = () => {
    navigate("/become-artist");
  };
  React.useEffect(() => {
    const fetchLandingData = async () => {
      try {
        setLoading(true);
        const data = await landingService.getLandingData();
        if (data.success) {
          setLandingData({
            continueWhereYouLeftOff: data.continueWhereYouLeftOff || [],
            recommendedForUser: data.recommendedForUser || [],
            liveSessions: data.liveSessions || []
          });
        } else {
          setError(data.message || t("user.load_error"));
        }
      } catch (err) {
        console.error("Failed to fetch landing data:", err);
        setError(t("user.content_error"));
      } finally {
        setLoading(false);
      }
    };
    fetchLandingData();
  }, []);
  const displayName = user?.display_name || user?.username || "Sara";
  const avatarUrl = user?.avatar_url || null;
  // Lives suggested based on preferences and activity
  const liveSessions = landingData.liveSessions || [];

  if (authLoading && !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6f63ff]"></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white font-sans text-gray-800">
      <style>{`
        .hero-bg-dots {
          background-image: radial-gradient(#e3e3e3 1px, transparent 1px);
          background-size: 18px 18px;
        }
        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #7B61FF; border-radius: 999px; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
{/* ── HEADER ── */}
      <Header />
{/* ── HERO ── */}<section className="hero-bg-dots relative min-h-screen overflow-hidden flex items-center justify-center">
  <div className="mx-auto max-w-7xl px-4 text-center w-full">
    {/* Decorative images */}
    <img
      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsrNhqG7l5mSTd-4TcOTmxuHIyJvI2f0O8mYd_3z0lr_OLeBtvETLqbyztQRjfya8Ev8T__ktHWwnhjeXQ0yDBjJA9xCZQnbUFd-sP9FIWsbQr8vWUa018-lpWBWvr2qZCPnp2keajsMqS8iPRqsWXAOcPE3Fmw300wusUAzEGIkiMGyYyA5XYvqrld2UM5RFSgg9TfI_T2bFS51yfJdI1mM1MPQ4jSP3smjHS6PtL8QxfuU_3YRRVUISqzvmIVjC24hDnex72qfM"
      alt=""
      className="absolute left-6 top-10 hidden h-24 w-24 rounded-xl object-cover shadow-lg md:block lg:left-8 lg:h-32 lg:w-24"
    />
    <img
      src="https://lh3.googleusercontent.com/aida-public/AB6AXuByXTvWy6huFZTsDsZOzOMZXqLKSis-vs5H4KslqVbFb8wOLNSa5DDObNmRJ9M56SKgTmif0M442XaWwFqJK2afqrBtWEpGscsAxbFN29VhRl7771ETXmPaOKf0swI2UnvPtG6XdRExv9FziSTLoUJpXy0OSsSZP8k_wpyaLzOLN0EhFA0QR2rH8q1RWGxczPx9hRQjEM5QGZ3yNaeLqVQM7s2APXHHnRfgoragikyuyvy60ZDJllGNZeuJx_gtdHOwwfc4q6QMTRY"
      alt=""
      className="absolute right-8 top-12 hidden h-20 w-28 rounded-full object-cover shadow-lg md:block lg:right-24 lg:h-24 lg:w-36"
    />
    <img
      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAH4ckJAwfhgEDbghOlClNj7MPXAeurxElGxyueaWQxtSoOQXHaLEv97F_4p2XSKmn1NLBIqE_SuQHQjkZmPvixzWvDSwLcWoRFNesuy8XHsfUknwWRdIMMVfEoLabXY2hggUvTVekf8XwoUn_dLb_3rqeEM8kmeR_xm9YPHt6LagyeWV75Pq9fOLzclFBdOnvF83HCmNveDNyc-NS6zf6NqZGio-NtJ02n0vTR2oLVDYlKTz5yJM5tpPyfmuYIcARLP1dA_4A3vCw"
      alt=""
      className="absolute bottom-2 left-8 hidden h-28 w-28 rounded-xl object-cover shadow-lg md:block lg:left-12 lg:h-36 lg:w-44"
    />
    <img
      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKJFQSdnKXTsFhpYwKSBQhws7D5ZWR-u_bbW4fEDKnjR0loJg-4YPBVQzB04wUZfVtCn-dbOxmcYcVT3PbotHnA6Kx-ZenNkY9iHQW_Pa27SkAWjQjyirA2AjctRXt-31_vecPl3pXG_yQykmBapmlXv1xX0L-uK2brN2bzQrFnP9DBOnQDs2MG07myRP1gmniD_vr1eFTE270dgs2mFH7vc3YUjI50pACVmHhQjmRU3hPi0LoGvX51kg61ibTgehEQtX-bovnnjU"
      alt=""
      className="absolute bottom-16 right-4 hidden h-28 w-20 rounded-xl object-cover shadow-lg md:block lg:right-8 lg:h-40 lg:w-28"
    />

    <div className="relative z-10 mx-auto max-w-4xl">
      <h1 className="mb-6 text-5xl font-medium tracking-tight text-gray-900 md:text-7xl md:leading-[1.15]">
        {t("user.welcome_back")} <br />
        <span className="inline-flex items-center justify-center gap-4">
          {displayName}.
          {/* <div className="h-14 w-14 rounded-full border-4 border-white shadow-md md:h-16 md:w-16 overflow-hidden relative flex shrink-0">
            {avatarUrl ? (
              <>
                <img
                  src={getImageUrl(avatarUrl)}
                  alt={displayName}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
                <div className="h-full w-full bg-[#6f63ff] hidden items-center justify-center text-white text-2xl font-bold absolute inset-0">
                  {displayName?.charAt(0).toUpperCase()}
                </div>
              </>
            ) : (
              <div className="h-full w-full bg-[#6f63ff] flex items-center justify-center text-white text-2xl font-bold">
                {displayName?.charAt(0).toUpperCase()}
              </div>
            )}
          </div> */}
        </span>
      </h1>

      <p className="mx-auto mb-8 max-w-xl text-sm leading-7 text-gray-500 md:text-base">
        {t("user.explore_sub")}
      </p>

      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
        <button
          onClick={() => navigate("/library")}
          className="rounded-xl border border-[#cfc8ff] px-7 py-3 text-sm font-medium text-[#6f63ff] hover:bg-[#f4f2ff]"
        >
          {t("user.go_library")}
        </button>

        {user?.is_artist ? (
          <button
            onClick={() => navigate("/artist")}
            className="rounded-xl bg-[#6f63ff] px-7 py-3 text-sm font-medium text-white shadow-lg shadow-[#6f63ff]/20 hover:bg-[#5a45d1]"
          >
            {t("user.go_studio")}
          </button>
        ) : (
          <button
            onClick={handleBecomeArtist}
            className="rounded-xl bg-[#6f63ff] px-7 py-3 text-sm font-medium text-white shadow-lg shadow-[#6f63ff]/20 hover:bg-[#5a45d1]"
          >
            {t("user.open_studio")}
          </button>
        )}
      </div>
    </div>
  </div>
</section>
      {/* ── MAIN CONTENT ── */}
      <main className="mx-auto max-w-7xl space-y-24 px-4 py-16">
        {/* Continue Where You Left Off */}
        {landingData.continueWhereYouLeftOff.length > 0 && (
          <section id="featured" className="py-20 px-6">
            <div className="max-w-7xl mx-auto w-full">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
                <h2 className="text-3xl font-bold">
                  {t("user.continue_where")} <span className="text-[#6f63ff]">{t("user.left_off")}</span>
                </h2>
                <button
                  className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"
                  onClick={() => navigate("/history")}
                >
                  {t("user.see_more")}
                </button>
              </div>
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                </div>
              ) : error ? (
                <p className="text-red-500">{error}</p>
              ) : (
                <>
                  <p className="text-gray-600 mb-8 text-sm">
                    {t("user.pick_up")}
                  </p>

                  <div className="sessions-grid">
                    {translatedData.continueWhereYouLeftOff.map((card, index) => (
                      <div
                        key={index}
                        className="group cursor-pointer min-w-0"
                        onClick={() => navigate(`/sketchbook/${card.sketchbook_id}`)}
                      >
                        <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                          <img
                            src={getImageUrl(card.image) || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"}
                            alt={card.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                          <button
                            className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/sketchbook/${card.sketchbook_id}`);
                            }}
                          >
                            <svg
                              className="w-6 h-6"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M7 17L17 7M17 7H7M17 7V17"
                              />
                            </svg>
                          </button>
                        </div>
                        <div className="flex justify-between items-start px-1">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-medium text-gray-900 mb-1 truncate">
                              {card.title}
                            </h3>
                            <p className="text-sm text-gray-400 font-normal">
                              <span key={i18n.language}>{formatRelativeTime(card.last_viewed_at)}</span>
                            </p>
                          </div>
                           <div className="flex gap-2 ml-4">
                              <button
                                className="transition-colors text-gray-400 hover:text-[#6f63ff] flex items-center justify-center p-1 rounded-full hover:bg-[#f4f2ff]"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSaveModalOpenFor(card.sketchbook_id);
                                }}
                              >
                                <BookmarkPlus className="w-5 h-5" strokeWidth={1.5} />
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
                </>
              )}
            </div>
          </section>
        )}
        {/* Recommended for You */}
        <section id="recommended">
        <SectionHeader
          title={t("user.recommended_you")}
          accent={t("user.for_you")}
          subtitle={t("user.recommended_sub")}
          buttonLabel={t("user.see_all")}
          onButtonClick={() => navigate("/recommended-artists")}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse relative rounded-[28px] bg-gray-100 h-64 w-full"></div>
            ))
          ) : translatedData.recommendedForUser.length > 0 ? (
            translatedData.recommendedForUser.map((artist) => (
              <div 
                key={artist.id} 
                className="group relative rounded-[28px] bg-[#6f63ff] p-8 text-center text-white shadow-xl shadow-[#6f63ff]/30 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Dismiss Button */}
                <button
                  className="absolute top-4 right-4 p-1 text-white/60 hover:text-white transition-colors z-10 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLandingData(prev => ({
                      ...prev,
                      recommendedForUser: prev.recommendedForUser.filter(a => a.id !== artist.id)
                    }));
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div 
                  className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/10 shadow-md transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                  onClick={() => {
                    if (artist.username) {
                      navigate(`/profile/${artist.username}`);
                    } else {
                      console.warn("Artist username is missing for ID:", artist.id);
                    }
                  }}
                >
                  <img
                    src={getImageUrl(artist.image) || `https://i.pravatar.cc/150?u=${artist.id}`}
                    alt={artist.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold tracking-tight group-hover:text-white/90">{artist.name}</h3>
                <p className="mb-8 mt-1 text-xs font-medium text-white/70 uppercase tracking-wider">{t("user.sketchify_suggested")}</p>

                <FollowButton
                  userId={artist.id}
                  initialFollowing={artist.is_following}
                  size="md"
                  showIcon={false}
                  className="w-full rounded-2xl bg-white py-3 text-sm font-bold text-[#6f63ff] hover:bg-[#f8f7ff] shadow-md transition-all active:scale-[0.98] cursor-pointer"
                />
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500">{t("user.no_recommendations")}</p>
          )}
        </div>
        </section>
        {/* Marketplace Section */}
        <section id="marketplace" className="py-12">
          <SectionHeader
            title="Shop Artist"
            accent="Sketchbooks"
            subtitle="Get high-res PDFs and raw images for study or commercial use."
            buttonLabel="Browse Marketplace"
            onButtonClick={() => navigate("/marketplace")}
          />
          <div 
            onClick={() => navigate("/marketplace")}
            className="group relative rounded-[32px] overflow-hidden bg-[#0F172A] aspect-[21/9] md:aspect-[21/7] cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
            <img 
              src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1600" 
              alt="Marketplace" 
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 z-20 flex flex-col justify-center px-8 md:px-16 w-full md:w-1/2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-300 font-bold text-[11px] uppercase tracking-wider rounded-full mb-4 border border-indigo-500/30 w-max">
                New Feature
              </div>
              <h3 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                Learn directly from the pros.
              </h3>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-8 max-w-sm">
                Support independent creators by purchasing their unedited, raw sketchbooks with personal or commercial licenses.
              </p>
              <button className="w-max px-6 py-3 bg-white text-[#0F172A] font-bold rounded-xl shadow-lg group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all">
                Explore Listings
              </button>
            </div>
          </div>
        </section>

        {/* Discover More */}
        <section id="discover">
          <SectionHeader
            title={t("user.discover_more")}
            accent={t("user.more")}
            subtitle={t("user.discover_sub")}
            buttonLabel={t("user.see_all")}
            onButtonClick={() => navigate("/techniques")}
          />
          <div className="grid gap-8 md:grid-cols-3">
            {discoverCards.map((item) => (
              <div 
                key={item.key} 
                className="group cursor-pointer"
                onClick={() => navigate(`/sketchbooks/technique?technique=${encodeURIComponent(item.key)}`)}
              >
                <div className="rounded-[30px] bg-[#bfb8ff] p-4 transition duration-300 group-hover:-translate-y-2">
                  <div className="mb-3 flex justify-center">
                    <span className="h-3 w-3 rounded-full bg-[#6f63ff]" />
                  </div>
                  <div className="overflow-hidden rounded-2xl shadow-xl">
                    <img src={item.image} alt={t(item.title)} className="aspect-[4/3] w-full object-cover" />
                  </div>
                  <div className="mt-4 rounded-xl bg-white px-3 py-3 text-center shadow-sm">
                    <span className="text-lg font-semibold text-gray-800">
                      {t(item.title)} {t("user.sessions")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        {/* Live & Upcoming Sessions */}
        <section id="livesession" className="py-20 px-6 bg-gray-50">
          <div className="max-w-7xl w-full mx-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
              <h2 className="text-3xl font-bold mb-2">
                {t("user.live_upcoming")} <span className="text-indigo-500">{t("user.sessions")}</span>
              </h2>
              <button
                className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"
                onClick={() => navigate("/live-sessions")}
              >
                {t("user.see_more")}
              </button>
            </div>
            <p className="text-gray-600 text-sm mb-8">
              {t("user.join_live")}
            </p>
            <div className="sessions-grid">
              {translatedData.liveSessions.map((session, index) => (
                <div
                  key={session.id || index}
                  onClick={() => handleSessionClick(session.title)}
                  className="min-w-0 bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 transform"
                >
                  <div className="relative aspect-[4/5]">
                    <img
                      src={getImageUrl(session.image) || "https://via.placeholder.com/400x500?text=Session"}
                      alt={session.title}
                      className="w-full h-full object-cover cursor-pointer"
                    />
                    <div
                      className={`absolute top-3 right-3 ${session.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'} text-white px-2 py-1 rounded text-xs font-semibold cursor-pointer`}
                    >
                      {session.status === 'live' ? t("live.live_now") : t("live.scheduled")}
                    </div>
                  </div>
                  <div className="p-4 min-w-0">
                    <h3 className="font-semibold mb-1 text-sm truncate">
                      {session.title}
                    </h3>
                    <p className="text-xs text-gray-600 mb-2">{session.artist}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span key={i18n.language}>{session.scheduled_at ? formatDate(session.scheduled_at, 'MMM d') : 'TBD'}</span>
                      <span>•</span>
                      <span key={i18n.language + 'time'}>{session.scheduled_at ? formatDate(session.scheduled_at, 'h:mm a') : 'TBD'}</span>
                    </div>
                  </div>
                </div>
              ))}
              {liveSessions.length === 0 && !loading && (
                <div className="col-span-full py-12 text-center text-gray-500 italic">
                  {t("user.no_sessions")}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      {/* ── FOR ARTISTS PLANS ── */}
      <ForArtistsPlans />
      {/* ── FOOTER ── */}
      <Footer />
    </div>
  );
};
export default UserLanding;
export function ForArtistsPlans() {
  const { t } = useTranslation();
  const [billing, setBilling] = useState("monthly");
const [selectedPlanId, setSelectedPlanId] = useState("pro");
  const plans = useMemo(
    () => [
      {
        id: "basic",
        name: t("public_landing.plans.basic.name"),
        description: t("public_landing.plans.basic.desc"),
        monthly: 0,
        yearly: 0 * 10,
        features: [
          t("public_landing.plans.basic.feat_1"),
          t("public_landing.plans.basic.feat_2"),
          t("public_landing.plans.basic.feat_3"),
        ],
      },
      {
        id: "pro",
        name: t("public_landing.plans.pro.name"),
        description: t("public_landing.plans.pro.desc"),
        monthly: 500,
        yearly: 500 * 10,
        features: [
          t("public_landing.plans.pro.feat_1"),
          t("public_landing.plans.pro.feat_2"),
          t("public_landing.plans.pro.feat_3"),
          t("public_landing.plans.pro.feat_4"),
        ],
        badge: t("public_landing.plans.most_popular")
      },
      {
        id: "premium",
        name: t("public_landing.plans.premium.name"),
        description: t("public_landing.plans.premium.desc"),
        monthly: 800,
        yearly: 800 * 10,
        features: [
          t("public_landing.plans.premium.feat_1"),
          t("public_landing.plans.premium.feat_2"),
          t("public_landing.plans.premium.feat_3"),
          t("public_landing.plans.premium.feat_4"),
        ],
      },
    ],
    [],
  );
  const priceFor = (p) => (billing === "monthly" ? p.monthly : p.yearly);
  const periodLabel = billing === "monthly" ? "Monthly" : "Yearly";
  const selectedPlan = plans.find((p) => p.id === selectedPlanId);
  return (
    <section id="forarticle" className="bg-white py-20 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-2">
            {t("plans.title")}{" "}
            <span className="text-indigo-500">{t("plans.for_artists")}</span>
          </h2>
          <p className="text-gray-600 text-sm">
            {t("plans.subtitle")}
          </p>
        </div>
        <div className="rounded-md bg-[#c8ccff] p-6 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {t("public_landing.plans.create_studio_title")}
              </h3>
              <p className="mt-1 text-[11px] text-white/80">
                {t("public_landing.plans.create_studio_sub")}
              </p>
            </div>
            <button
              className="h-7 rounded-md bg-[#6b6bff] px-3 text-[11px] font-semibold text-white hover:opacity-90"
              onClick={() => (window.location.href = "/auth")}
            >
              {t("public_landing.plans.view_plans")}
            </button>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mx-auto flex w-full max-w-[320px] rounded-full bg-[#eef2ff] p-1">
                <button
                  onClick={() => setBilling("monthly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",
                    billing === "monthly"
                      ? "bg-white text-[#6b6bff] shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.monthly")}
                </button>
                <button
                  onClick={() => setBilling("yearly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",
                    billing === "yearly"
                      ? "bg-[#6b6bff] text-white shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.yearly")}
                </button>
              </div>
              <div className="mt-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedPlan?.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedPlan?.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {selectedPlan ? priceFor(selectedPlan) : ""}{" "}
                      {t("public_landing.plans.mad")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {billing === "monthly" ? t("public_landing.plans.monthly") : t("public_landing.plans.yearly")}
                    </p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3 text-sm text-slate-700">
                  {selectedPlan?.features?.map((f) => (
                    <Feature key={f} text={f} />
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-3">
              {plans.map((p) => {
                const active = p.id === selectedPlanId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlanId(p.id)}
                    className={[
                      "w-full rounded-xl bg-white px-4 py-4 text-left shadow-sm transition",
                      active
                        ? "ring-2 ring-[#6b6bff] shadow-md"
                        : "hover:shadow-md",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <span
                          className={[
                            "mt-1 inline-flex h-3 w-3 rounded-full border",
                            active
                              ? "border-[#6b6bff] bg-[#6b6bff]"
                              : "border-slate-300 bg-white",
                          ].join(" ")}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              {p.name}
                            </span>
                            {p.badge ? (
                              <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-semibold text-[#6b6bff]">
                                {p.badge}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {p.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">
                          {priceFor(p)} {t("public_landing.plans.mad")}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {billing === "monthly" ? t("public_landing.plans.monthly") : t("public_landing.plans.yearly")}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function Feature({ text }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-sm">{text}</span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eef2ff] text-[#6b6bff]">✓</span>
    </li>
  );
}

