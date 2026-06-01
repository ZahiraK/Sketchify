import React, { useState, useEffect, useCallback, useRef } from "react";
import { Search, Plus, ChevronLeft, ChevronRight, ChevronDown, MoreVertical, Trash2, X, AlertTriangle, BookmarkPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";
import LibraryCard from "../../components/UserLanding/LibraryCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import SaveBookmarkButton from "../../components/UserLanding/SaveBookmarkButton";
import { PurchasesPanel } from "../Marketplace/MyPurchases";
import { getImageUrl } from "../../utils/imageUrl";

const MyLibrary = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const getTabFromSearch = (search) => {
    const tab = new URLSearchParams(search).get("tab");
    if (tab === "lists") return "Lists";
    if (tab === "purchases") return "Purchases";
    return "Likes";
  };

  const [activeTab, setActiveTab] = useState(() => getTabFromSearch(location.search));
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [listSearch, setListSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [category, setCategory] = useState("All Works");
  const [sort, setSort] = useState("recently_opened");
  const [showMoreOpen, setShowMoreOpen] = useState(false);
  const [tags, setTags] = useState([{ key: "All", label: "All" }]);
  const moreRef = useRef(null);
  const listMenuRef = useRef(null);
  const listsLoadedRef = useRef(false);
  const [listMenuOpenFor, setListMenuOpenFor] = useState(null);
  const [listToDelete, setListToDelete] = useState(null);

  const VISIBLE_TAGS = 3;
  const FALLBACK_TAGS = ["Pen", "Watercolor", "Pencil", "Digital", "Ink"];

  const categoryOptions = [
    { label: t("library.tab_all"), value: "All Works" },
    { label: t("library.tab_in_progress") || "In Progress", value: "in_progress" },
    { label: t("library.tab_completed") || "Completed", value: "completed" },
  ];

  const sortOptions = [
    { label: t("library.sort_recent"), value: "recently_opened" },
    { label: t("library.sort_newest"), value: "newest" },
    { label: t("library.sort_oldest"), value: "oldest" },
    { label: t("library.sort_alpha"), value: "title" },
  ];

  const allTag = tags[0];
  const techniqueTags = tags.slice(1);
  const visibleTags = techniqueTags.slice(0, VISIBLE_TAGS - 1);
  const moreTags = techniqueTags.slice(VISIBLE_TAGS - 1);
  const activeSortLabel = sortOptions.find((o) => o.value === sort)?.label || t("library.sort");

  const tagsMatch = (a, b) => {
    if (!a || !b) return false;
    if (a === "All" || b === "All") return a === b;
    return a.toLowerCase() === b.toLowerCase();
  };

  const isTagActive = (tagKey) => tagsMatch(activeTag, tagKey);
  const hasActiveFilters =
    activeTag !== "All" || category !== "All Works" || search.trim() !== "";

  const pillClass = (active) =>
    `px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
      active
        ? "bg-[#6f63ff] text-white shadow-sm"
        : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
    }`;

  useEffect(() => {
    const handler = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setShowMoreOpen(false);
      }
      if (listMenuOpenFor !== null && !e.target.closest("[data-list-menu]")) {
        setListMenuOpenFor(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [listMenuOpenFor]);

  const switchTab = useCallback(
    (tab) => {
      setActiveTab(tab);
      const params = new URLSearchParams(location.search);
      if (tab === "Lists") {
        params.set("tab", "lists");
      } else if (tab === "Purchases") {
        params.set("tab", "purchases");
      } else {
        params.delete("tab");
      }
      const nextSearch = params.toString();
      navigate(
        { pathname: "/library", search: nextSearch ? `?${nextSearch}` : "" },
        { replace: true },
      );
    },
    [location.search, navigate],
  );

  useEffect(() => {
    setActiveTab(getTabFromSearch(location.search));
  }, [location.search]);

  useEffect(() => {
    let cancelled = false;

    const fetchTags = async () => {
      try {
        const res = await axiosInstance.get("/marketplace/tags");
        if (cancelled) return;

        const fromApi = (res.data.tags || []).map((tag) => ({
          key: tag,
          label: tag,
        }));

        const source =
          fromApi.length > 0
            ? fromApi
            : FALLBACK_TAGS.map((tag) => ({ key: tag, label: tag }));

        setTags([{ key: "All", label: t("artists.all") || "All" }, ...source]);
      } catch (err) {
        console.error("Failed to load technique tags:", err);
        if (!cancelled) {
          setTags([
            { key: "All", label: t("artists.all") || "All" },
            ...FALLBACK_TAGS.map((tag) => ({ key: tag, label: tag })),
          ]);
        }
      }
    };

    fetchTags();
    return () => {
      cancelled = true;
    };
  }, [t]);

  // States for Likes
  const [likes, setLikes] = useState([]);
  const [loadingLikes, setLoadingLikes] = useState(false);

  // States for Lists
  const [lists, setLists] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [saveModalOpenFor, setSaveModalOpenFor] = useState(null); // to handle recommendation saves
  const [savedSketchbookMap, setSavedSketchbookMap] = useState({});
  const carouselRef = useRef(null);

  const handleSketchbookSaved = ({ sketchbookId }) => {
    if (sketchbookId) {
      setSavedSketchbookMap((prev) => ({ ...prev, [sketchbookId]: true }));
    }
  };

  // States for Recommendations
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Fetch Likes
  const fetchLikes = useCallback(async () => {
    setLoadingLikes(true);
    try {
      const res = await axiosInstance.get("/library", {
        params: {
          search: search?.trim() || undefined,
          tag: activeTag !== "All" ? activeTag : undefined,
          category: category !== "All Works" ? category : undefined,
          sort,
        },
      });
      setLikes(res.data.data || []);
    } catch (err) {
      toast.error(t("library.load_error") || "Failed to load likes");
    } finally {
      setLoadingLikes(false);
    }
  }, [t, search, activeTag, category, sort]);

  // Fetch Lists
  const fetchLists = useCallback(async (silent = false) => {
    if (!silent) setLoadingLists(true);
    try {
      const res = await axiosInstance.get("/library-lists");
      setLists(res.data.data);
      listsLoadedRef.current = true;
    } catch (err) {
      toast.error("Failed to load lists");
    } finally {
      if (!silent) setLoadingLists(false);
    }
  }, []);

  // Fetch Recommendations
  const fetchRecommendations = useCallback(async () => {
    setLoadingRecommendations(true);
    try {
      const res = await axiosInstance.get("/library/recommendations");
      const items = res.data.data || [];
      setRecommendations(items);
      const map = {};
      items.forEach((sb) => {
        if (sb.id && sb.is_saved) map[sb.id] = true;
      });
      setSavedSketchbookMap(map);
    } catch (err) {
      console.error("Failed to load recommendations");
    } finally {
      setLoadingRecommendations(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "Lists") {
      fetchLists(listsLoadedRef.current);
    }
  }, [activeTab, fetchLists]);

  useEffect(() => {
    if (location.pathname !== "/library" || activeTab !== "Lists") return;
    if (!listsLoadedRef.current) return;
    fetchLists(true);
  }, [location.pathname, activeTab, fetchLists]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && activeTab === "Lists") {
        fetchLists(listsLoadedRef.current);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [activeTab, fetchLists]);

  useEffect(() => {
    if (activeTab !== "Likes") return;
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        setSearch(searchInput);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [activeTab, searchInput, search]);

  useEffect(() => {
    if (activeTab !== "Likes") return;
    fetchLikes();
  }, [activeTab, search, activeTag, category, sort, fetchLikes]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const handleUnsaveLike = async (id) => {
    const previous = likes;
    setLikes((prev) => prev.filter((s) => s.id !== id));
    try {
      await axiosInstance.post(`/sketchbooks/${id}/like`);
      toast.success(t("library.removed") || "Removed from likes");
    } catch (err) {
      setLikes(previous);
      toast.error(t("library.remove_error") || "Error removing from likes");
    }
  };

  const scrollAmount = 300;

  const fallbackImages = [
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1582201942988-13e60e4556ee?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800"
  ];

  const handleScroll = (direction) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const handleListClick = (listId) => {
    navigate(`/library/lists/${listId}`);
  };

  const handleDeleteList = () => {
    if (!listToDelete) return;

    const deletedList = listToDelete;
    const deletedId = deletedList.id;

    setListToDelete(null);
    setLists((prev) => prev.filter((list) => list.id !== deletedId));
    toast.success(t("library.list_deleted") || "List deleted");

    axiosInstance.delete(`/library-lists/${deletedId}`).catch(() => {
      setLists((prev) => {
        const next = [...prev, deletedList];
        return next.sort((a, b) => b.id - a.id);
      });
      toast.error(t("library.list_delete_error") || "Failed to delete list");
    });
  };

  const filteredLists = lists.filter((list) =>
    !listSearch || list.name.toLowerCase().includes(listSearch.toLowerCase())
  );

  const clearLikesFilters = () => {
    setSearchInput("");
    setSearch("");
    setActiveTag("All");
    setCategory("All Works");
    setSort("recently_opened");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleTagChange = (tag) => {
    setActiveTag(tag);
  };

  // List collage thumbnail — soft placeholder when empty
  const ListThumbnail = ({ thumbnails, count = 0 }) => {
    const validThumbnails = Array.isArray(thumbnails) ? thumbnails.filter(Boolean) : [];

    if (validThumbnails.length === 0) {
      return (
        <div className="w-full aspect-square xl:aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#f4f2ff] via-[#f8f7ff] to-[#ece8ff] border border-[#6f63ff]/10 flex flex-col items-center justify-center gap-1.5">
          <BookmarkPlus size={22} className="text-[#6f63ff]/35" strokeWidth={1.5} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6f63ff]/45">
            {count === 0 ? "Empty" : `${count} items`}
          </span>
        </div>
      );
    }

    const displayThumbnails = [...validThumbnails];
    while (displayThumbnails.length < 4) {
      displayThumbnails.push(null);
    }

    return (
      <div className="w-full aspect-square xl:aspect-[4/3] grid grid-cols-2 grid-rows-2 gap-1 bg-gray-100 overflow-hidden rounded-2xl ring-1 ring-black/[0.04]">
        {displayThumbnails.slice(0, 4).map((thumb, idx) => (
          <div key={idx} className="w-full h-full bg-gray-50 flex items-center justify-center relative overflow-hidden">
            {thumb ? (
              thumb.startsWith("#") ? (
                <div className="w-full h-full" style={{ backgroundColor: thumb }} />
              ) : (
                <img src={thumb} alt="" className="w-full h-full object-cover" />
              )
            ) : (
              <div className="w-full h-full bg-gray-100/80" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-12">

        {/* Title */}
        <div className="mb-8">
          <h1 className="text-[34px] font-semibold tracking-tight text-gray-900 mb-2">
            {t("library.title") || "My Library"}
          </h1>
          <p className="mt-2 text-sm text-gray-400 max-w-2xl">
            {activeTab === "Lists"
              ? t("library.subtitle_lists") ||
                "Organize your favorite sketchbooks into custom lists."
              : activeTab === "Purchases"
                ? "Sketchbooks you bought — download PDF or ZIP files here."
              : t("library.subtitle_likes") ||
                "Browse and search the sketchbooks you've liked."}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-2 mb-6">
          <button
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "Likes"
                ? "bg-[#6f63ff] text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
            }`}
            onClick={() => switchTab("Likes")}
          >
            {t("library.tab_likes") || "Likes"}
          </button>
          <button
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "Lists"
                ? "bg-[#6f63ff] text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
            }`}
            onClick={() => switchTab("Lists")}
          >
            {t("library.tab_lists") || "Lists"}
          </button>
          <button
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeTab === "Purchases"
                ? "bg-[#6f63ff] text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
            }`}
            onClick={() => switchTab("Purchases")}
          >
            {t("library.tab_purchases", "Purchases")}
          </button>

          {activeTab === "Lists" && (
            <button
              onClick={() => setCreateModalOpen(true)}
              className="ml-auto flex items-center gap-2 bg-[#6f63ff] hover:bg-[#5a45d1] text-white px-4 py-2 rounded-full text-xs font-semibold transition-all shadow-sm"
            >
              <Plus size={14} strokeWidth={2.5} /> {t("library.create_list") || "Create a List"}
            </button>
          )}
        </div>

        {/* Search + Filters */}
        {activeTab !== "Purchases" && (
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm overflow-visible">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {activeTab === "Lists" ? (
              <div className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-[#F9FAFB] px-4 py-2 focus-within:border-[#6f63ff] transition-colors">
                <Search size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search lists..."
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  className="outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent w-full min-w-0"
                />
                {listSearch && (
                  <button
                    type="button"
                    onClick={() => setListSearch("")}
                    className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-[#F9FAFB] px-4 py-2 focus-within:border-[#6f63ff] transition-colors"
              >
                <Search size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder={t("library.search_sketchbook_placeholder") || "Search for a sketchbook..."}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent w-full min-w-0"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setSearch("");
                    }}
                    className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
                  >
                    ✕
                  </button>
                )}
              </form>
            )}

            {activeTab === "Likes" && (
              <div className="flex items-center gap-2 shrink-0 min-w-0">
                <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar min-w-0">
                  {allTag && (
                    <button
                      type="button"
                      onClick={() => handleTagChange(allTag.key)}
                      className={pillClass(isTagActive(allTag.key))}
                    >
                      {allTag.label}
                    </button>
                  )}
                  {visibleTags.map((tag) => (
                    <button
                      key={tag.key}
                      type="button"
                      onClick={() => handleTagChange(tag.key)}
                      className={pillClass(isTagActive(tag.key))}
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>

                {(moreTags.length > 0 || categoryOptions.length > 1) && (
                  <div className="relative shrink-0" ref={moreRef}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMoreOpen((v) => !v);
                      }}
                      className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                        moreTags.some((c) => isTagActive(c.key)) ||
                        categoryOptions.slice(1).some((c) => c.value === category)
                          ? "bg-[#6f63ff] text-white border-[#6f63ff] shadow-sm"
                          : "bg-white text-gray-500 border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                      }`}
                    >
                      {moreTags.some((c) => isTagActive(c.key))
                        ? moreTags.find((c) => isTagActive(c.key))?.label
                        : categoryOptions.slice(1).find((c) => c.value === category)?.label ||
                          "More"}{" "}
                      <ChevronDown
                        size={11}
                        className={`transition-transform ${showMoreOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {showMoreOpen && (
                      <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] py-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                        {moreTags.map((tag) => (
                          <button
                            key={tag.key}
                            type="button"
                            onClick={() => {
                              handleTagChange(tag.key);
                              setShowMoreOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                              isTagActive(tag.key)
                                ? "text-[#6f63ff] bg-indigo-50"
                                : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                            }`}
                          >
                            {tag.label}
                          </button>
                        ))}
                        {moreTags.length > 0 && categoryOptions.length > 1 && (
                          <div className="h-px bg-gray-100 my-1 mx-3" />
                        )}
                        {categoryOptions.length > 1 && (
                          <>
                            <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                              {t("library.filter_status") || "Status"}
                            </p>
                            {categoryOptions.map((cat) => (
                              <button
                                key={cat.value}
                                type="button"
                                onClick={() => {
                                  setCategory(cat.value);
                                  setShowMoreOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                                  category === cat.value
                                    ? "text-[#6f63ff] bg-indigo-50"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                                }`}
                              >
                                {cat.label}
                              </button>
                            ))}
                          </>
                        )}
                        <div className="h-px bg-gray-100 my-1 mx-3" />
                        <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                          {t("library.sort")}
                        </p>
                        {sortOptions.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setSort(opt.value);
                              setShowMoreOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                              sort === opt.value
                                ? "text-[#6f63ff] bg-indigo-50"
                                : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="hidden lg:flex items-center gap-1.5 shrink-0 text-[11px] text-gray-400">
                  <span>{activeSortLabel}</span>
                </div>
              </div>
            )}
          </div>

          {activeTab === "Likes" && (
            <p className="mt-2 text-[11px] text-gray-400">
              {t("library.search_sketchbook_hint") || "Search by name, artist, or tags"}
            </p>
          )}

          {activeTab === "Likes" && hasActiveFilters && (
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
              <span>
                {likes.length > 0
                  ? `${likes.length} result${likes.length === 1 ? "" : "s"}`
                  : "No results"}
              </span>
              <button
                type="button"
                onClick={clearLikesFilters}
                className="font-semibold text-[#6f63ff] hover:underline"
              >
                {t("library.clear_filters")}
              </button>
            </div>
          )}
        </div>
        )}

        {activeTab === "Purchases" && <PurchasesPanel embedded />}

        {/* Lists Content (Restored to Collage Style) */}
        {activeTab === "Lists" && (
        <>
            {loadingLists ? (
              <div className="grid gap-6 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-gray-200 rounded-[24px] aspect-[4/3] w-full" />
                ))}
              </div>
            ) : (
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  <button
                    onClick={() => setCreateModalOpen(true)}
                    className="group rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#6f63ff]/40 bg-white/60 hover:bg-[#faf9ff] transition-all flex flex-col min-h-[220px] cursor-pointer items-center justify-center"
                  >
                    <div className="flex flex-col items-center gap-2.5 text-[#6f63ff]">
                      <div className="w-12 h-12 rounded-2xl bg-[#f4f2ff] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Plus size={24} strokeWidth={2.5} />
                      </div>
                      <span className="font-semibold text-sm">Create a List</span>
                    </div>
                  </button>

                  {filteredLists.map((list) => (
                    <div
                      key={list.id}
                      className="group relative bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 hover:border-[#6f63ff]/20 overflow-visible cursor-pointer flex flex-col transition-all"
                      onClick={() => handleListClick(list.id)}
                    >
                      <div
                        className="absolute top-3 right-3 z-20"
                        data-list-menu
                        ref={listMenuOpenFor === list.id ? listMenuRef : null}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setListMenuOpenFor((current) =>
                              current === list.id ? null : list.id,
                            );
                          }}
                          className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm flex items-center justify-center text-gray-400 hover:text-gray-800 hover:border-gray-200 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 opacity-100 transition-all"
                          aria-label="List options"
                        >
                          <MoreVertical size={16} />
                        </button>
                        {listMenuOpenFor === list.id && (
                          <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl py-1 min-w-[140px] z-30">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setListToDelete(list);
                                setListMenuOpenFor(null);
                              }}
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors text-left"
                            >
                              <Trash2 size={14} />
                              {t("library.delete_list") || "Delete list"}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-3 pb-0">
                        <ListThumbnail thumbnails={list.thumbnails} count={list.sketchbooks_count} />
                      </div>

                      <div className="p-4 pt-3">
                        <h3 className="text-[15px] font-bold text-[#0F172A] truncate group-hover:text-[#6f63ff] transition-colors pr-8">
                          {list.name}
                        </h3>
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[12px] text-gray-400">
                          <span className="font-medium">
                            {list.sketchbooks_count}{" "}
                            {list.sketchbooks_count === 1 ? "item" : "items"}
                          </span>
                          <span>{list.updated_at}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            )}
        </>
        )}

        {/* Likes Content */}
        {activeTab === "Likes" && (
          <>
            {loadingLikes ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                {Array.from({ length: 10 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}
              </div>
            ) : likes.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                {likes.map((sb) => (
                  <LibraryCard
                    key={sb.id}
                    sketchbook={sb}
                    onUnsave={handleUnsaveLike}
                    onOpen={(book) => navigateToSketchbook(navigate, book)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-6 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#f4f2ff] flex items-center justify-center shrink-0">
                  <Search size={18} className="text-[#6f63ff]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 mb-0.5">
                    {hasActiveFilters ? t("library.no_results") : "No likes yet"}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {hasActiveFilters
                      ? t("library.no_results_sub")
                      : "Explore the community to find sketchbooks you love."}
                  </p>
                </div>
                {hasActiveFilters ? (
                  <button
                    onClick={clearLikesFilters}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors shrink-0"
                  >
                    {t("library.clear_filters")}
                  </button>
                ) : (
                  <button
                    onClick={() => navigate("/explore")}
                    className="px-4 py-2.5 rounded-xl bg-[#6f63ff] hover:bg-[#5a45d1] text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    {t("library.explore_cta") || "Explore sketchbooks"}
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* Recommendations Rails (Image 2 style) */}
        {recommendations.length > 0 && (
          <div className="mt-16 pt-10 border-t border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-1 px-1">Recommended for you</h2>
            <p className="text-sm text-gray-400 mb-6 px-1">Based on the art styles and techniques of the sketchbooks you've saved.</p>
            
            <div className="relative group/carousel">
              {/* Carousel Left/Right Floating Arrows */}
              <button 
                onClick={() => handleScroll('left')} 
                className="absolute left-[-20px] top-[40%] -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)] flex items-center justify-center text-gray-700 z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity disabled:opacity-0 hover:scale-110"
              >
                <ChevronLeft size={24} />
              </button>
              
              <button 
                onClick={() => handleScroll('right')} 
                className="absolute right-[-20px] top-[40%] -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)] flex items-center justify-center text-gray-700 z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:scale-110"
              >
                <ChevronRight size={24} />
              </button>

              {/* Carousel Track */}
              <div 
                ref={carouselRef} 
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-6 px-1" 
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                 {recommendations.map((sb) => (
                   <div
                     key={sb.id}
                     className="group cursor-pointer min-w-0 snap-start shrink-0 w-[calc(100vw-3rem)] sm:w-[calc(50vw-2rem)] md:w-[calc(33.333vw-2.5rem)] lg:w-[calc(25vw-3rem)] max-w-[280px] flex flex-col transition-transform hover:translate-y-[-2px]"
                     onClick={() => navigateToSketchbook(navigate, sb)}
                   >
                     {/* Square Image Cover, big rounded corners */}
                     <div className="relative overflow-hidden rounded-[24px] mb-3 aspect-square shadow-sm bg-gray-100 border border-black/5">
                       {sb.cover?.image ? (
                         <img src={getImageUrl(sb.cover.image)} alt={sb.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                       ) : (
                         <img src={fallbackImages[sb.id % fallbackImages.length]} alt={sb.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                       )}
                     </div>

                     {/* Details - Title & Icon row, then time below */}
                     <div className="px-1 flex flex-col">
                       <div className="flex items-center justify-between gap-3">
                          <h3 className="text-[18px] font-bold text-[#0F172A] truncate">
                            {sb.title}
                          </h3>
                          <SaveBookmarkButton
                            isSaved={!!savedSketchbookMap[sb.id]}
                            size={22}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSaveModalOpenFor(sb.id);
                            }}
                          />
                       </div>
                       
                       <p className="text-[#8895A6] text-[14px] mt-0.5 truncate">
                         {sb.artist || sb.user?.display_name || sb.user?.username || "Unknown"}
                       </p>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        )}

      </main>

      <SaveToListModal
        isOpen={createModalOpen || !!saveModalOpenFor}
        onClose={() => {
          setCreateModalOpen(false);
          setSaveModalOpenFor(null);
          fetchLists(true);
        }}
        sketchbookId={saveModalOpenFor}
        startInCreate={createModalOpen && !saveModalOpenFor}
        onSaved={handleSketchbookSaved}
      />

      {listToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setListToDelete(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-6 pt-6 gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                <AlertTriangle size={22} className="text-red-500" />
              </div>
              <button
                type="button"
                onClick={() => setListToDelete(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                aria-label="Cancel"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-6 py-4">
              <h2 className="text-[17px] font-bold text-gray-900 mb-1.5">
                {t("library.delete_list_title") || "Delete this list?"}
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("library.delete_list_message", { name: listToDelete.name }) ||
                  `"${listToDelete.name}" will be permanently removed. The sketchbooks inside it won't be deleted from your likes.`}
              </p>
            </div>

            <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setListToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-all"
              >
                {t("common.cancel") || "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleDeleteList}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Trash2 size={14} />
                {t("library.delete_list_confirm") || "Delete list"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default MyLibrary;
