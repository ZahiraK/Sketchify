import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import SaveBookmarkButton from "../../components/UserLanding/SaveBookmarkButton";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";
import { Search, ChevronDown } from "lucide-react";

const FALLBACK_TAGS = ["Pen", "Watercolor", "Pencil", "Digital", "Ink"];

function normalizeTags(raw) {
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return [raw.trim()];
    }
  }
  return [];
}

function tagsMatch(a, b) {
  if (!a || !b) return false;
  if (a === "All" || b === "All") return a === b;
  return a.toLowerCase() === b.toLowerCase();
}

function resolveTagKey(rawTag, availableTags) {
  if (!rawTag || rawTag === "All") return "All";
  const match = availableTags.find((tag) => tagsMatch(tag.key, rawTag));
  return match ? match.key : rawTag;
}

const Explore = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();

  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [saveModalOpenFor, setSaveModalOpenFor] = useState(null);
  const [savedSketchbookMap, setSavedSketchbookMap] = useState({});
  const [tags, setTags] = useState([{ key: "All", label: "All" }]);
  const [showTagMoreOpen, setShowTagMoreOpen] = useState(false);
  const tagMoreRef = useRef(null);
  const fetchIdRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);
  const urlSyncRef = useRef(false);
  const tagsResolvedRef = useRef(false);
  const initialTechniqueRef = useRef(searchParams.get("technique") || "All");
  const initialSearchRef = useRef(searchParams.get("search") || "");
  const initialSortRef = useRef(searchParams.get("sort") || "newest");

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [activeTag, setActiveTag] = useState(
    searchParams.get("technique") || "All",
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [totalCount, setTotalCount] = useState(0);

  const VISIBLE_TAGS = 3;

  const sortOptions = [
    { label: t("library.sort_newest") || "Newest", value: "newest" },
    { label: t("explore.sort_popular") || "Popular", value: "popular" },
  ];

  const pillClass = (active) =>
    `px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
      active
        ? "bg-[#6f63ff] text-white shadow-sm"
        : "bg-white text-gray-500 border border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
    }`;

  const allTag = tags[0];
  const techniqueTags = tags.slice(1);
  const visibleTags = techniqueTags.slice(0, VISIBLE_TAGS - 1);
  const moreTags = techniqueTags.slice(VISIBLE_TAGS - 1);

  const updateUrl = useCallback(
    (technique, q, sortVal = sort) => {
      urlSyncRef.current = true;
      const sp = new URLSearchParams();
      if (technique && technique !== "All") sp.set("technique", technique);
      if (q?.trim()) sp.set("search", q.trim());
      if (sortVal && sortVal !== "newest") sp.set("sort", sortVal);
      setSearchParams(sp, { replace: true });
    },
    [setSearchParams, sort],
  );

  useEffect(() => {
    const handler = (e) => {
      if (tagMoreRef.current && !tagMoreRef.current.contains(e.target)) {
        setShowTagMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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

        const nextTags = [
          { key: "All", label: t("artists.all") || "All" },
          ...source,
        ];
        setTags(nextTags);

        if (!tagsResolvedRef.current) {
          const urlTechnique = initialTechniqueRef.current;
          if (urlTechnique && urlTechnique !== "All") {
            const resolved = resolveTagKey(urlTechnique, nextTags);
            setActiveTag(resolved);
            if (!tagsMatch(resolved, urlTechnique)) {
              updateUrl(resolved, initialSearchRef.current, initialSortRef.current);
            }
          }
          tagsResolvedRef.current = true;
        }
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
  }, [i18n.language]);

  useEffect(() => {
    if (urlSyncRef.current) {
      urlSyncRef.current = false;
      return;
    }

    const urlSearch = searchParams.get("search") || "";
    const urlTechnique = searchParams.get("technique") || "All";
    const urlSort = searchParams.get("sort") || "newest";
    const resolvedTechnique = resolveTagKey(urlTechnique, tags);

    if (!tagsMatch(activeTag, resolvedTechnique)) {
      setActiveTag(resolvedTechnique);
    }
    if (urlSort !== sort) {
      setSort(urlSort);
    }
    if (urlSearch !== search && searchInput === search) {
      setSearchInput(urlSearch);
      setSearch(urlSearch);
    }
  }, [searchParams, tags, activeTag, sort, search, searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        setSearch(searchInput);
        updateUrl(activeTag, searchInput, sort);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, search, activeTag, sort, updateUrl]);

  const handleSketchbookSaved = ({ sketchbookId }) => {
    if (sketchbookId) {
      setSavedSketchbookMap((prev) => ({ ...prev, [sketchbookId]: true }));
    }
  };

  const syncSavedMapFromItems = (items, replace = false) => {
    setSavedSketchbookMap((prev) => {
      const next = replace ? {} : { ...prev };
      items.forEach((sb) => {
        if (sb.id && sb.is_saved) next[sb.id] = true;
      });
      return next;
    });
  };

  const fetchSketchbooks = useCallback(async (pageNum, technique, q, sortVal, append = false) => {
    const requestId = ++fetchIdRef.current;

    try {
      if (append) {
        setLoadingMore(true);
      } else if (!hasLoadedOnceRef.current) {
        setLoading(true);
      }
      setError(null);

      const response = await axiosInstance.get("/sketchbooks/by-technique", {
        params: {
          page: pageNum,
          technique: technique !== "All" ? technique : undefined,
          search: q?.trim() || undefined,
          sort: sortVal !== "newest" ? sortVal : undefined,
        },
      });

      if (requestId !== fetchIdRef.current) return;

      if (response.data?.success) {
        const newData = response.data.data || [];
        const meta = response.data.meta || {};
        setSketchbooks((prev) => (append ? [...prev, ...newData] : newData));
        syncSavedMapFromItems(newData, !append);
        setTotalCount(meta.total ?? newData.length);
        setHasMore((meta.current_page || 1) < (meta.last_page || 1));
        setPage(pageNum);
        hasLoadedOnceRef.current = true;
      } else if (!append) {
        setSketchbooks([]);
        setTotalCount(0);
        setError(response.data?.message || "Failed to load sketchbooks.");
      }
    } catch (err) {
      if (requestId !== fetchIdRef.current) return;
      console.error("Error fetching sketchbooks:", err);
      if (!append) {
        setSketchbooks([]);
        setTotalCount(0);
        setError("Failed to load sketchbooks. Please try again.");
      }
    } finally {
      if (requestId === fetchIdRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchSketchbooks(1, activeTag, search, sort);
  }, [activeTag, search, sort, fetchSketchbooks]);

  const handleTagChange = (tag) => {
    setActiveTag(tag);
    setSearch(searchInput);
    updateUrl(tag, searchInput, sort);
  };

  const handleSortChange = (value) => {
    setSort(value);
    updateUrl(activeTag, searchInput, value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    updateUrl(activeTag, searchInput, sort);
  };

  const handleLoadMore = () => {
    fetchSketchbooks(page + 1, activeTag, search, sort, true);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setActiveTag("All");
    setSort("newest");
    updateUrl("All", "", "newest");
  };

  const getCoverUrl = (sketchbook) =>
    getImageUrl(sketchbook.cover_image || sketchbook.cover?.image) ||
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800";

  const isTagActive = (tagKey) => tagsMatch(activeTag, tagKey);
  const showInitialLoading = loading && !hasLoadedOnceRef.current;
  const showEmpty = !loading && !error && sketchbooks.length === 0;
  const hasActiveFilters = activeTag !== "All" || search.trim() !== "" || sort !== "newest";
  const activeSortLabel = sortOptions.find((o) => o.value === sort)?.label || sort;
  const moreIsActive =
    moreTags.some((c) => isTagActive(c.key)) || sort !== "newest";
  const moreLabel =
    moreTags.find((c) => isTagActive(c.key))?.label ||
    (sort !== "newest" ? activeSortLabel : t("user.more") || "More");

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full">
        <div className="mb-8">
          <h1 className="text-[34px] font-semibold tracking-tight text-gray-900 mb-2">
            {t("nav.explore") || "Explore"}
          </h1>
          <p className="mt-2 text-sm text-gray-400 max-w-2xl">
            {t("user.discover_sub") ||
              "Explore new styles, fresh sketchbooks, and creators from across the platform."}
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm overflow-visible">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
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
                    updateUrl(activeTag, "", sort);
                  }}
                  className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
                >
                  ✕
                </button>
              )}
            </form>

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

              {(moreTags.length > 0 || sortOptions.length > 0) && (
                <div className="relative shrink-0" ref={tagMoreRef}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowTagMoreOpen((v) => !v);
                    }}
                    className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                      moreIsActive
                        ? "bg-[#6f63ff] text-white border-[#6f63ff] shadow-sm"
                        : "bg-white text-gray-500 border-gray-200 hover:border-[#6f63ff] hover:text-[#6f63ff]"
                    }`}
                  >
                    {moreLabel}{" "}
                    <ChevronDown
                      size={11}
                      className={`transition-transform ${showTagMoreOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {showTagMoreOpen && (
                    <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] py-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                      {moreTags.map((tag) => (
                        <button
                          key={tag.key}
                          type="button"
                          onClick={() => {
                            handleTagChange(tag.key);
                            setShowTagMoreOpen(false);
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
                      {moreTags.length > 0 && sortOptions.length > 0 && (
                        <div className="h-px bg-gray-100 my-1 mx-3" />
                      )}
                      {sortOptions.length > 0 && (
                        <>
                          <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                            {t("library.sort") || "Sort"}
                          </p>
                          {sortOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => {
                                handleSortChange(option.value);
                                setShowTagMoreOpen(false);
                              }}
                              className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${
                                sort === option.value
                                  ? "text-[#6f63ff] bg-indigo-50"
                                  : "text-gray-600 hover:bg-gray-50 hover:text-[#6f63ff]"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <span>
                {totalCount > 0
                  ? `${totalCount} result${totalCount === 1 ? "" : "s"}`
                  : t("library.no_results") || "No results"}
              </span>
              <span className="hidden sm:inline text-gray-300">·</span>
              <span className="hidden sm:inline">
                {t("library.search_sketchbook_hint") || "Search by name, artist, or tags"}
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-[#6f63ff] hover:underline"
              >
                {t("library.clear_filters") || "Clear filters"}
              </button>
            </div>
          )}
        </div>

        {showInitialLoading && (
          <div className="text-center py-20 flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#6f63ff]" />
            <p className="text-gray-400 font-semibold text-sm">
              {t("user.searching_inspiration") || "Searching..."}
            </p>
          </div>
        )}

        {!showInitialLoading && error && (
          <div className="text-center py-20 bg-white rounded-3xl border border-red-100">
            <p className="text-sm text-red-500 mb-4">{error}</p>
            <button
              onClick={() => fetchSketchbooks(1, activeTag, search, sort)}
              className="px-6 py-2.5 bg-[#6f63ff] text-white rounded-xl text-sm font-bold hover:bg-[#5a45d1] transition-colors"
            >
              {t("common.retry") || "Try again"}
            </button>
          </div>
        )}

        {!showInitialLoading && !error && sketchbooks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sketchbooks.map((sketchbook) => {
              const tagList = normalizeTags(sketchbook.technique_tags);
              return (
                <div
                  key={sketchbook.id}
                  className="group cursor-pointer min-w-0"
                  onClick={() => navigateToSketchbook(navigate, sketchbook)}
                >
                  <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                    <img
                      src={getCoverUrl(sketchbook)}
                      alt={sketchbook.title || "Sketchbook"}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                    {user && (
                      <SaveBookmarkButton
                        variant="overlay"
                        isSaved={!!savedSketchbookMap[sketchbook.id]}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSaveModalOpenFor(sketchbook.id);
                        }}
                      />
                    )}
                  </div>

                  <div className="px-1 min-w-0">
                    <h3 className="text-[15px] font-bold text-gray-900 mb-1 truncate">
                      {sketchbook.title || "Untitled"}
                    </h3>
                    <p className="text-[11px] text-gray-400 truncate">
                      {t("search.by") || "By"}{" "}
                      {sketchbook.artist ||
                        sketchbook.user?.display_name ||
                        sketchbook.user?.username ||
                        "Unknown"}
                    </p>
                    {tagList.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tagList.slice(0, 2).map((tag) => (
                          <span
                            key={`${sketchbook.id}-${tag}`}
                            className="px-2 py-0.5 bg-[#f4f2ff] text-[#6f63ff] text-[10px] font-semibold rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <SaveToListModal
          isOpen={!!saveModalOpenFor}
          onClose={() => setSaveModalOpenFor(null)}
          sketchbookId={saveModalOpenFor}
          onSaved={handleSketchbookSaved}
        />

        {showEmpty && (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              {t("techniques.no_sketchbooks") || "No sketchbooks found"}
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              {t("library.no_results_sub") || "Try a different search or filter."}
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2.5 bg-[#6f63ff] text-white rounded-xl text-sm font-bold hover:bg-[#5a45d1] transition-colors"
            >
              {t("library.clear_filters") || "Clear all filters"}
            </button>
          </div>
        )}

        {hasMore && !loading && !error && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="bg-indigo-50 text-[#6f63ff] font-bold py-3 px-8 rounded-xl flex items-center gap-2 hover:bg-[#6f63ff] hover:text-white transition-all duration-300 text-sm disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : t("artists.show_more") || "Show more"}
              {!loadingMore && <ChevronDown size={16} />}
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

export default Explore;
