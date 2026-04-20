import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Heart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LayoutGrid,
  List,
  ArrowUpRight,
  X,
  Sparkles,
} from "lucide-react";
import axiosInstance from "../../api/axios";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

/* ─── Art-type filter tabs (technique_tag values from DB) ─────────────────── */
const ART_TYPES = [
  { label: "All",              value: "" },
  { label: "Popular",          value: "__popular__" },
  { label: "Watercolor",       value: "watercolor" },
  { label: "Pencil",           value: "pencil" },
  { label: "Digital",          value: "digital" },
  { label: "Ink",              value: "ink" },
  { label: "Oil",              value: "oil" },
];

/* ─── Single card component ───────────────────────────────────────────────── */
function SketchCard({ listing, isSelected, onClick }) {
  const [liked, setLiked] = useState(false);

  return (
    <div
      className={`flex flex-col cursor-pointer group rounded-2xl transition-all duration-200 ${
        isSelected ? "ring-2 ring-indigo-400" : ""
      }`}
      onClick={onClick}
    >
      {/* Cover image */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-100 aspect-[4/3] mb-3">
        {listing.is_boosted && (
          <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
            <Sparkles size={9} className="text-amber-400" /> PRO
          </div>
        )}
        <img
          src={listing.cover}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&h=300&fit=crop";
          }}
        />
        <button
          className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
          onClick={(e) => { e.stopPropagation(); onClick(); }}
        >
          <ArrowUpRight size={13} className="text-gray-700" />
        </button>
      </div>

      {/* Info row */}
      <div className="flex items-start justify-between px-0.5">
        <div className="flex-1 min-w-0">
          <h3 className="text-[14px] font-semibold text-gray-900 truncate leading-snug group-hover:text-indigo-600 transition-colors">
            {listing.title}
          </h3>
          <p className="text-[12px] text-gray-400 mt-0.5">
            By {listing.artist?.display_name || listing.artist?.username}
          </p>
          <p className="text-[13px] font-bold text-gray-900 mt-1">
            ${listing.price_personal}
          </p>
        </div>
        <div className="flex flex-col items-center gap-0.5 ml-2 shrink-0 mt-0.5">
          <button
            onClick={(e) => { e.stopPropagation(); setLiked((l) => !l); }}
            className="focus:outline-none"
          >
            <Heart
              size={14}
              className={`transition-colors ${
                liked ? "fill-red-500 text-red-500" : "text-gray-300 hover:text-red-400"
              }`}
            />
          </button>
          <span className="text-[10px] text-gray-400 font-medium leading-none">
            {listing.likes_count > 999
              ? `${(listing.likes_count / 1000).toFixed(0)}k`
              : listing.likes_count || 0}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Detail sidebar panel ────────────────────────────────────────────────── */
function DetailPanel({ listing, related, onNavigate, onClose }) {
  if (!listing) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Close btn (mobile) */}
      <div className="flex items-center justify-between p-4 pb-0">
        <span className="text-[12px] text-gray-400 font-medium">Preview</span>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <X size={13} />
        </button>
      </div>

      <div className="p-4">
        {/* Cover */}
        <div className="rounded-xl overflow-hidden mb-4 aspect-[4/3] bg-gray-100">
          <img
            src={listing.cover}
            alt={listing.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src =
                "https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&h=300&fit=crop";
            }}
          />
        </div>

        <h3 className="text-[15px] font-bold text-gray-900">{listing.title}</h3>
        <p className="text-[12px] text-gray-400 mt-0.5 mb-1">
          By {listing.artist?.display_name || listing.artist?.username}
        </p>
        <p className="text-[15px] font-bold text-gray-900 mb-2">
          ${listing.price_personal}
        </p>

        {listing.description && (
          <p className="text-[12px] text-gray-500 leading-relaxed mb-3 line-clamp-3">
            {listing.description}
          </p>
        )}
        {listing.page_count > 0 && (
          <p className="text-[12px] text-gray-400 mb-4">{listing.page_count} pages</p>
        )}

        {/* Tags */}
        {listing.technique_tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {listing.technique_tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[11px] font-medium capitalize"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* CTA buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate(listing)}
            className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-[13px] font-semibold hover:bg-gray-200 transition-colors"
          >
            Take a look
          </button>
          <button
            onClick={() => onNavigate(listing)}
            className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white text-[13px] font-semibold hover:bg-indigo-600 transition-colors"
          >
            Buy Sketchbook
          </button>
        </div>
      </div>

      {/* Related sketchbooks */}
      {related?.length > 0 && (
        <div className="border-t border-gray-100 p-4">
          <h4 className="text-[13px] font-bold text-gray-800 mb-3">Related Sketchbooks</h4>
          <div className="grid grid-cols-2 gap-2">
            {related.slice(0, 4).map((rel) => (
              <div
                key={rel.id}
                className="cursor-pointer group"
                onClick={() => onNavigate(rel)}
              >
                <div className="rounded-xl overflow-hidden aspect-[4/3] bg-gray-100 mb-1.5">
                  <img
                    src={rel.cover}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1544816155-12df9643f363?w=200&h=150&fit=crop";
                    }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-gray-700 truncate">
                  {rel.title}
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-gray-400">
                    {rel.likes_count > 999
                      ? `${(rel.likes_count / 1000).toFixed(0)}k`
                      : rel.likes_count || 0}{" "}
                    ♥
                  </p>
                  <p className="text-[11px] font-bold text-gray-700">${rel.price_personal}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────────────────── */
const MarketplaceBrowse = () => {
  const navigate = useNavigate();

  const [params, setParams] = useState({ page: 1, sort: "popular", search: "", tag: "" });
  const [data, setData] = useState({ data: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [activeType, setActiveType] = useState(""); // ART_TYPES value
  const [selectedListing, setSelectedListing] = useState(null);
  const [relatedListings, setRelatedListings] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  /* Fetch listings */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    axiosInstance
      .get("/marketplace", { params })
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          // Auto-select first item when in list view
          if (viewMode === "list" && res.data.data.length > 0 && !selectedListing) {
            setSelectedListing(res.data.data[0]);
          }
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params]);

  /* Fetch trending tags from DB */
  useEffect(() => {
    axiosInstance
      .get("/marketplace/tags")
      .then((res) => setTrendingTags(res.data.tags || []))
      .catch(() => {});
  }, []);

  /* Fetch related listings when a listing is selected */
  useEffect(() => {
    if (!selectedListing) { setRelatedListings([]); return; }
    setDetailLoading(true);
    axiosInstance
      .get(`/marketplace/${selectedListing.artist?.username}/${selectedListing.id}`)
      .then((res) => setRelatedListings(res.data.related || []))
      .catch(() => setRelatedListings([]))
      .finally(() => setDetailLoading(false));
  }, [selectedListing?.id]);

  const handleSearch = (e) => {
    e.preventDefault();
    setParams((p) => ({ ...p, search: searchInput, page: 1 }));
    setSelectedListing(null);
  };

  const handleTypeFilter = (type) => {
    setActiveType(type.value);
    setSelectedListing(null);
    setParams((p) => ({
      ...p,
      tag: type.value === "__popular__" || type.value === "" ? "" : type.value,
      sort: type.value === "__popular__" ? "popular" : "new",
      page: 1,
    }));
  };

  const handleCardClick = (listing) => {
    setSelectedListing(listing);
    // Switch to list-style layout if in grid (show panel alongside grid)
    setViewMode("list");
  };

  const handleNavigate = (listing) => {
    navigate(`/marketplace/${listing.artist?.username}/${listing.id}`);
  };

  const handleTagClick = (tag) => {
    setSearchInput(tag);
    setParams((p) => ({ ...p, search: tag, page: 1 }));
    setSelectedListing(null);
  };

  const currentCount = data.data.length;
  const totalCount = data.meta?.total || 0;

  return (
    <div className="min-h-screen bg-[#f4f4f6] flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 pt-28 pb-16">

        {/* ── Filter bar ──────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl px-4 py-2.5 shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-3 mb-6">
          {/* Art type tabs */}
          <div className="flex gap-1 overflow-x-auto hide-scrollbar flex-1">
            {ART_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => handleTypeFilter(type)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                  activeType === type.value
                    ? "bg-gray-900 text-white"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* Right: filter icon + view toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 transition-colors">
              <SlidersHorizontal size={15} />
            </button>
            <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
              <button
                onClick={() => setViewMode("grid")}
                title="Grid view"
                className={`w-9 h-9 flex items-center justify-center transition-colors ${
                  viewMode === "grid" ? "bg-indigo-500 text-white" : "text-gray-400 hover:bg-gray-50"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => {
                  setViewMode("list");
                  if (!selectedListing && data.data.length > 0) {
                    setSelectedListing(data.data[0]);
                  }
                }}
                title="List view"
                className={`w-9 h-9 flex items-center justify-center transition-colors ${
                  viewMode === "list" ? "bg-indigo-500 text-white" : "text-gray-400 hover:bg-gray-50"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Searchbar ───────────────────────────────────────────────────── */}
        <form onSubmit={handleSearch} className="relative flex items-center mb-5 max-w-md">
          <Search size={15} className="absolute left-3 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search sketchbooks, artists or techniques…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-9 pr-24 py-2.5 rounded-xl border border-gray-200 bg-white text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:border-indigo-300 transition-colors shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-indigo-500 text-white text-[12px] font-semibold rounded-lg hover:bg-indigo-600 transition-colors"
          >
            Search
          </button>
        </form>

        {/* Results count */}
        {!loading && (
          <p className="text-[12px] text-gray-400 font-medium mb-4">
            {params.search
              ? `Results for "${params.search}" — ${totalCount} sketchbooks`
              : `Showing ${currentCount} of ${totalCount} sketchbooks`}
          </p>
        )}

        {/* ── Content area ────────────────────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 size={32} className="animate-spin text-indigo-400" />
          </div>
        ) : currentCount === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-sm">
            <h3 className="text-[18px] font-bold text-gray-800 mb-2">No sketchbooks found</h3>
            <p className="text-gray-400 text-[13px]">Try adjusting your search or filters.</p>
            <button
              onClick={() => { setSearchInput(""); setParams({ page: 1, sort: "popular", search: "", tag: "" }); setActiveType(""); }}
              className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-xl text-[13px] font-semibold hover:bg-indigo-600 transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className={`flex gap-6 ${selectedListing ? "items-start" : ""}`}>
            {/* Main grid */}
            <div className={`flex-1 min-w-0 grid gap-5 ${
              selectedListing
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
            }`}>
              {data.data.map((listing) => (
                <SketchCard
                  key={listing.id}
                  listing={listing}
                  isSelected={selectedListing?.id === listing.id}
                  onClick={() => handleCardClick(listing)}
                />
              ))}
            </div>

            {/* Detail sidebar — shown when a listing is selected */}
            {selectedListing && (
              <div className="w-[320px] shrink-0 sticky top-24">
                {detailLoading ? (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex justify-center">
                    <Loader2 size={24} className="animate-spin text-indigo-400" />
                  </div>
                ) : (
                  <DetailPanel
                    listing={selectedListing}
                    related={relatedListings}
                    onNavigate={handleNavigate}
                    onClose={() => setSelectedListing(null)}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Trending Tags (from DB) ──────────────────────────────────────── */}
        {trendingTags.length > 0 && (
          <div className="mt-12">
            <h2 className="text-[16px] font-bold text-gray-900 mb-4">Trending Tags</h2>
            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className={`px-4 py-1.5 rounded-full border text-[13px] font-medium transition-colors capitalize ${
                    params.search === tag
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Pagination ──────────────────────────────────────────────────── */}
        {data.meta && data.meta.last_page > 1 && (
          <div className="flex justify-center mt-10 gap-2">
            <button
              disabled={params.page === 1}
              onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}
              className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors shadow-sm"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: Math.min(data.meta.last_page, 7) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setParams((p) => ({ ...p, page }))}
                  className={`w-9 h-9 rounded-xl text-[13px] font-semibold border transition-colors shadow-sm ${
                    params.page === page
                      ? "bg-indigo-500 text-white border-indigo-500"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              disabled={params.page === data.meta.last_page}
              onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}
              className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors shadow-sm"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MarketplaceBrowse;
