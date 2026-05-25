import React, { useState, useMemo, useEffect, lazy, Suspense } from "react";
import useSmartTranslation from "../../hooks/useSmartTranslation";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FollowButton from "../../components/UserLanding/FollowButton";
import landingService from "../../api/landingService";
import axiosInstance from "../../api/axios";
import {
  fetchDiscoverCards,
  resolveDiscoverCardImage,
  techniqueTranslationKey,
} from "../../utils/discoverTechniques";
import { getImageUrl } from "../../utils/imageUrl";
import { formatRelativeTime, formatDate } from "../../utils/dateFormat";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import SaveBookmarkButton from "../../components/UserLanding/SaveBookmarkButton";
import { unsaveSketchbook } from "../../utils/sketchbookSave";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";
import toast from "react-hot-toast";

const ForArtistsPlans = lazy(() => import("../../components/ForArtistsPlans"));

const DISCOVER_SKELETON_COUNT = 3;

function SectionHeader({
  title,
  accent,
  subtitle,
  buttonLabel,
  onButtonClick,
  multiline = false,
}) {
  return (
    <div className="mb-8 flex items-center justify-between gap-4">
      <div>
        <h2
          className={`font-semibold tracking-tight text-gray-900 ${multiline ? "text-[28px] leading-tight" : "text-[34px]"}`}
        >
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
  const { t, i18n, currentLang, translateMany } = useSmartTranslation();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [heroImages, setHeroImages] = useState([]);
  const [landingData, setLandingData] = useState({
    continueWhereYouLeftOff: [],
    recommendedForUser: [],
    liveSessions: [],
  });
  const [titleTranslations, setTitleTranslations] = useState({});

  const [saveModalOpenFor, setSaveModalOpenFor] = useState(null);
  const [savedSketchbookMap, setSavedSketchbookMap] = useState({});
  const [unsavingId, setUnsavingId] = useState(null);
  const [discoverCards, setDiscoverCards] = useState([]);

  const handleSketchbookSaved = ({ sketchbookId }) => {
    if (sketchbookId) {
      setSavedSketchbookMap((prev) => ({ ...prev, [sketchbookId]: true }));
    }
  };

  const handleBookmarkClick = async (e, sketchbookId) => {
    e.stopPropagation();
    if (!sketchbookId || unsavingId === sketchbookId) return;

    if (savedSketchbookMap[sketchbookId]) {
      setUnsavingId(sketchbookId);
      try {
        await unsaveSketchbook(sketchbookId);
        setSavedSketchbookMap((prev) => ({ ...prev, [sketchbookId]: false }));
        toast.success(t("user.removed_library") || "Removed from saved");
      } catch {
        toast.error(t("library.remove_error") || "Could not remove save");
      } finally {
        setUnsavingId(null);
      }
      return;
    }

    setSaveModalOpenFor(sketchbookId);
  };

  useEffect(() => {
    const map = {};
    landingData.continueWhereYouLeftOff.forEach((card) => {
      if (card.sketchbook_id && (card.is_saved || card.is_liked)) {
        map[card.sketchbook_id] = true;
      }
    });
    setSavedSketchbookMap(map);
  }, [landingData.continueWhereYouLeftOff]);
  const [discoverLoading, setDiscoverLoading] = useState(true);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDiscoverCards = async () => {
      setDiscoverLoading(true);
      try {
        const cards = await fetchDiscoverCards(axiosInstance, DISCOVER_SKELETON_COUNT);
        if (!cancelled) {
          setDiscoverCards(cards);
        }
      } catch (err) {
        console.error("Failed to load discover techniques:", err);
        if (!cancelled) {
          setDiscoverCards([]);
        }
      } finally {
        if (!cancelled) {
          setDiscoverLoading(false);
        }
      }
    };

    loadDiscoverCards();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      import("../../assets/images/landing/hero/image1.png"),
      import("../../assets/images/landing/hero/image2.png"),
      import("../../assets/images/landing/hero/image.png"),
    ]).then((modules) => {
      if (!cancelled) {
        setHeroImages(modules.map((module) => module.default));
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const translateTitles = async () => {
      if (currentLang === "en") {
        setTitleTranslations({});
        return;
      }

      const titles = [
        ...landingData.continueWhereYouLeftOff.map((item) => item.title),
        ...landingData.liveSessions.map((item) => item.title),
      ].filter(Boolean);

      if (!titles.length) {
        setTitleTranslations({});
        return;
      }

      try {
        const translated = await translateMany(titles);
        if (cancelled) return;

        const map = {};
        titles.forEach((title, index) => {
          map[title] = translated[index] ?? title;
        });
        setTitleTranslations(map);
      } catch (err) {
        console.error("Failed to translate dynamic data:", err);
        if (!cancelled) setTitleTranslations({});
      }
    };

    let idleId;
    let timeoutId;

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => translateTitles(), {
        timeout: 2500,
      });
    } else {
      timeoutId = window.setTimeout(() => translateTitles(), 150);
    }

    return () => {
      cancelled = true;
      if (idleId != null) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId != null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [landingData, currentLang, translateMany]);

  const displayData = useMemo(() => {
    const translateTitle = (title) =>
      currentLang === "en" ? title : (titleTranslations[title] ?? title);

    return {
      continueWhereYouLeftOff: landingData.continueWhereYouLeftOff.map((item) => ({
        ...item,
        title: translateTitle(item.title),
      })),
      recommendedForUser: landingData.recommendedForUser,
      liveSessions: landingData.liveSessions.map((item) => ({
        ...item,
        title: translateTitle(item.title),
      })),
    };
  }, [landingData, titleTranslations, currentLang]);
  const handleBecomeArtist = () => {
    navigate("/become-artist");
  };
  useEffect(() => {
    let cancelled = false;
    const userId = user?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    const cached = landingService.readLandingCache(userId);

    const applyLandingPayload = async (data, { awaitRecommendations = false } = {}) => {
      const { immediate, enrichment } = landingService.applyLandingPayload(data, userId);
      const needsEnrichment = immediate.recommendedForUser.length < 4;

      if (!cancelled) {
        setLandingData(immediate);
      }

      if (!needsEnrichment) {
        if (!cancelled) setRecommendationsLoading(false);
        return;
      }

      setRecommendationsLoading(true);

      if (awaitRecommendations) {
        const enriched = await enrichment;
        if (!cancelled) {
          setLandingData(enriched);
          setRecommendationsLoading(false);
        }
        return;
      }

      enrichment
        .then((enriched) => {
          if (!cancelled) {
            setLandingData(enriched);
            setRecommendationsLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) setRecommendationsLoading(false);
        });
    };

    if (cached?.success) {
      applyLandingPayload(cached);
      setLoading(false);
      setError(null);
    }

    const fetchLandingData = async (background = false) => {
      try {
        if (!background && !cached?.success) {
          setLoading(true);
          setRecommendationsLoading(true);
        }

        const data = await landingService.fetchLandingData(userId);

        if (cancelled) return;

        if (data?.success) {
          await applyLandingPayload(data, { awaitRecommendations: !background });
          setError(null);
        } else if (!background && !cached?.success) {
          setError(data.message || t("user.load_error"));
          setRecommendationsLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch landing data:", err);
        if (!background && !cached?.success) {
          setError(
            isBackendUnavailableError(err)
              ? backendUnavailableMessage()
              : t("user.content_error"),
          );
        }
        if (!cancelled) {
          setRecommendationsLoading(false);
        }
      } finally {
        if (!cancelled && !background) {
          setLoading(false);
        }
      }
    };

    if (cached?.success) {
      fetchLandingData(true);
    } else {
      fetchLandingData(false);
    }

    const handleRefresh = () => {
      fetchLandingData(true);
    };

    window.addEventListener("focus", handleRefresh);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleRefresh);
    };
  }, [user?.id, location.key]);
  const displayName = user?.display_name || user?.username || t("user.guest_name", "Artist");
  const avatarUrl = user?.avatar_url || null;

  const handleSessionClick = (session) => {
    if (session?.id) {
      navigate(`/live/${session.id}`);
    }
  };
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
      {/* ── HERO ── */}
      <section className="hero-bg-dots relative min-h-screen overflow-hidden flex items-center justify-center">
        <div className="mx-auto max-w-7xl px-4 text-center w-full">
          {/* Decorative images */}
          {heroImages[0] && (
            <img
              src={heroImages[0]}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="absolute left-6 top-32 hidden h-24 w-24 rounded-[32px] object-cover shadow-lg md:block lg:left-8 lg:h-32 lg:w-24"
            />
          )}
          {heroImages[1] && (
            <img
              src={heroImages[1]}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="absolute right-8 top-36 hidden h-20 w-28 rounded-[40px] object-cover shadow-lg md:block lg:right-24 lg:h-24 lg:w-36"
            />
          )}
          {heroImages[2] && (
            <img
              src={heroImages[2]}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="absolute bottom-2 left-8 hidden h-28 w-28 rounded-[36px] object-cover shadow-lg md:block lg:left-12 lg:h-36 lg:w-44"
            />
          )}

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
        {(loading || landingData.continueWhereYouLeftOff.length > 0) && (
          <section id="featured" className="py-20 px-6">
            <div className="max-w-7xl mx-auto w-full">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
                <h2 className="text-3xl font-bold">
                  {t("user.continue_where")}{" "}
                  <span className="text-[#6f63ff]">{t("user.left_off")}</span>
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
                    {displayData.continueWhereYouLeftOff.map(
                      (card, index) => (
                        <div
                          key={card.sketchbook_id ?? index}
                          className="group cursor-pointer min-w-0"
                          onClick={() => navigateToSketchbook(navigate, card)}
                        >
                          <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                            <img
                              src={
                                getImageUrl(card.image) ||
                                "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"
                              }
                              alt={card.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                            <button
                              className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToSketchbook(navigate, card);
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
                                <span key={i18n.language}>
                                  {formatRelativeTime(card.last_viewed_at)}
                                </span>
                              </p>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <SaveBookmarkButton
                                isSaved={!!savedSketchbookMap[card.sketchbook_id]}
                                loading={unsavingId === card.sketchbook_id}
                                onClick={(e) => handleBookmarkClick(e, card.sketchbook_id)}
                              />
                            </div>
                          </div>
                        </div>
                      ),
                    )}
                  </div>

                  <SaveToListModal
                    isOpen={!!saveModalOpenFor}
                    onClose={() => setSaveModalOpenFor(null)}
                    sketchbookId={saveModalOpenFor}
                    onSaved={handleSketchbookSaved}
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
            onButtonClick={() => navigate("/artists")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading || recommendationsLoading ? (
              [...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse relative rounded-[28px] bg-gray-100 h-64 w-full"
                ></div>
              ))
            ) : displayData.recommendedForUser.length > 0 ? (
              displayData.recommendedForUser.map((artist) => (
                <div
                  key={artist.id}
                  className="group relative rounded-[28px] bg-[#6f63ff] p-8 text-center text-white shadow-xl shadow-[#6f63ff]/30 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Dismiss Button */}
                  <button
                    className="absolute top-4 right-4 p-1 text-white/60 hover:text-white transition-colors z-10 cursor-pointer"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (user?.id) {
                        landingService.dismissArtist(user.id, artist.id);
                      }

                      const remaining = displayData.recommendedForUser.filter(
                        (a) => a.id !== artist.id,
                      );

                      setLandingData((prev) => ({
                        ...prev,
                        recommendedForUser: remaining,
                      }));

                      if (!user?.id) return;

                      const replacement = await landingService.fetchRecommendedFallback(
                        user.id,
                        {
                          excludeIds: displayData.recommendedForUser.map((a) => a.id),
                          limit: 1,
                        },
                      );

                      if (replacement.length) {
                        setLandingData((prev) => ({
                          ...prev,
                          recommendedForUser: [...remaining, ...replacement],
                        }));
                      }
                    }}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>

                  <div
                    className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/10 shadow-md transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                    onClick={() => {
                      if (artist.username) {
                        navigate(`/profile/${artist.username}`);
                      } else {
                        console.warn(
                          "Artist username is missing for ID:",
                          artist.id,
                        );
                      }
                    }}
                  >
                    <img
                      src={
                        getImageUrl(artist.image) ||
                        `https://i.pravatar.cc/150?u=${artist.id}`
                      }
                      alt={artist.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight group-hover:text-white/90">
                    {artist.name}
                  </h3>
                  <p className="mb-8 mt-1 text-xs font-medium text-white/70 uppercase tracking-wider">
                    {t("user.sketchify_suggested")}
                  </p>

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
              <p className="col-span-full text-center text-gray-500">
                {t("user.no_recommendations")}
              </p>
            )}
          </div>
        </section>
        {/* Discover More */}
        <section id="discover">
          <SectionHeader
            title={t("user.discover_more")}
            accent={t("user.more")}
            subtitle={t("user.discover_sub")}
            buttonLabel={t("user.see_all")}
            onButtonClick={() => navigate("/explore")}
          />
          <div className="grid gap-8 md:grid-cols-3">
            {discoverLoading
              ? Array.from({ length: DISCOVER_SKELETON_COUNT }).map((_, index) => (
                  <div
                    key={`discover-skeleton-${index}`}
                    className="rounded-[30px] bg-[#bfb8ff]/40 p-4 animate-pulse min-h-[280px]"
                  />
                ))
              : discoverCards.map((item) => {
                  const translationKey = techniqueTranslationKey(item.label);
                  const techniqueLabel = translationKey
                    ? t(translationKey)
                    : item.label;

                  return (
              <div
                key={item.key}
                className="group cursor-pointer"
                onClick={() =>
                  navigate(
                    `/explore?technique=${encodeURIComponent(item.key)}`,
                  )
                }
              >
                <div className="rounded-[30px] bg-[#bfb8ff] p-4 transition duration-300 group-hover:-translate-y-2">
                  <div className="mb-3 flex justify-center">
                    <span className="h-3 w-3 rounded-full bg-[#6f63ff]" />
                  </div>
                  <div className="overflow-hidden rounded-2xl shadow-xl">
                    <img
                      src={resolveDiscoverCardImage(item.image, getImageUrl)}
                      alt={techniqueLabel}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 rounded-xl bg-white px-3 py-3 text-center shadow-sm">
                    <span className="text-lg font-semibold text-gray-800">
                      {techniqueLabel}
                    </span>
                    <p className="mt-1 text-sm text-gray-500">
                      {item.count > 0
                        ? t("user.discover_count", {
                            count: item.count,
                            defaultValue: "{{count}} sketchbooks",
                          })
                        : t("user.discover_browse", {
                            defaultValue: "Browse sketchbooks",
                          })}
                    </p>
                  </div>
                </div>
              </div>
                  );
                })}
          </div>
        </section>
        {/* Live & Upcoming Sessions */}
        <section id="livesession">
          <SectionHeader
            title={t("user.live_upcoming")}
            accent={t("user.sessions")}
            subtitle={t("user.join_live")}
            buttonLabel={t("user.see_more")}
            onButtonClick={() => navigate("/live-sessions")}
          />
          <div className="sessions-grid">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse aspect-[4/5] rounded-[22px] bg-gray-100"
                />
              ))
            ) : (
              displayData.liveSessions.map((session, index) => (
              <div
                key={session.id || index}
                onClick={() => handleSessionClick(session)}
                className="group min-w-0 cursor-pointer"
              >
                <div className="relative mb-4 aspect-[4/5] overflow-hidden rounded-[22px] shadow-sm">
                  <img
                    src={
                      getImageUrl(session.image) ||
                      "https://via.placeholder.com/400x500?text=Session"
                    }
                    alt={session.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    className={`absolute top-4 right-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm ${
                      session.status === "live"
                        ? "bg-red-500 animate-pulse"
                        : "bg-[#6f63ff]"
                    }`}
                  >
                    {session.status === "live"
                      ? t("live.live_now")
                      : t("live.scheduled")}
                  </div>
                </div>
                <div className="px-1 min-w-0">
                  <h3 className="mb-1 truncate text-[15px] font-bold text-gray-900">
                    {session.title}
                  </h3>
                  <p className="mb-1 text-[11px] text-gray-400">
                    {session.artist}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400">
                    <span key={i18n.language}>
                      {session.scheduled_at
                        ? formatDate(session.scheduled_at, "MMM d")
                        : "TBD"}
                    </span>
                    <span>•</span>
                    <span key={i18n.language + "time"}>
                      {session.scheduled_at
                        ? formatDate(session.scheduled_at, "h:mm a")
                        : "TBD"}
                    </span>
                  </div>
                </div>
              </div>
            ))
            )}
            {displayData.liveSessions.length === 0 && !loading && (
              <div className="col-span-full py-12 text-center text-sm text-gray-400">
                {t("user.no_sessions")}
              </div>
            )}
          </div>
        </section>
      </main>
      <Suspense fallback={<div className="h-40" aria-hidden="true" />}>
        <ForArtistsPlans />
      </Suspense>
      <Footer />
    </div>
  );
};
export default UserLanding;
