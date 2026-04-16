import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, ArrowDown, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import axiosInstance from "../../api/axios";
import ListingCard from "../../components/Marketplace/ListingCard";

const MarketplaceBrowse = () => {
  const [params, setParams] = useState({
    page: 1,
    sort: "popular",
    search: "",
    tag: "",
    license: "",
  });

  const [data, setData] = useState({ data: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");

  const fetchListings = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/marketplace", { params });
      setData(res.data);
    } catch {
      // Keep existing data on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [params]);

  const handleSearch = (e) => {
    e.preventDefault();
    setParams((p) => ({ ...p, search: searchInput, page: 1 }));
  };

  const currentCount = data.data.length;
  const totalCount = data.meta?.total || 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0F172A] pb-24">
      {/* ── Header / Search Hero ───────────────────────────────────── */}
      <div className="bg-[#0F172A] pt-12 pb-24 relative px-4">
        <div className="max-w-6xl mx-auto text-center text-white relative z-10">
          <h1 className="text-[32px] md:text-[40px] font-extrabold tracking-tight mb-4 text-white drop-shadow-sm">
            Discover original sketchbooks
          </h1>
          <p className="text-[16px] text-white/80 max-w-lg mx-auto mb-8 font-medium">
            Learn from the process of top artists. Buy high-resolution digital sketchbooks for study, reference, or commercial use.
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative flex">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </span>
            <input
              type="text"
              placeholder="Search sketchbooks, artists, or techniques..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-12 pr-32 py-4 rounded-2xl bg-white text-[#0F172A] placeholder-gray-400 focus:outline-none shadow-2xl text-[15px]"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
        
        {/* Curved un-mask */}
        <div className="absolute -bottom-1 left-0 right-0 h-12 bg-[#f8fafc]" style={{ clipPath: "polygon(0 100%, 100% 100%, 100% 0, 0 100%, 0 0, 100% 0)", borderTopLeftRadius: "100% 100%", borderTopRightRadius: "100% 100%" }} />
      </div>

      {/* ── Main Content ───────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-20">
        
        {/* Filters Bar */}
        <div className="bg-white rounded-2xl p-2 shadow-sm border border-gray-100 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 mb-8">
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {["", "Graphite", "Watercolor", "Ink", "Digital", "Charcoal"].map((t) => (
              <button
                key={t}
                onClick={() => setParams((p) => ({ ...p, tag: t, page: 1 }))}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${params.tag === t ? "bg-[#0F172A] text-white shadow-md" : "bg-gray-50 text-[#8895A6] hover:bg-gray-100"}`}
              >
                {t || "All"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar shrink-0">
            <select
              value={params.license}
              onChange={(e) => setParams((p) => ({ ...p, license: e.target.value, page: 1 }))}
              className="px-4 py-2 rounded-xl border border-gray-200 text-[13px] font-bold text-[#0F172A] focus:outline-none appearance-none pr-8 relative bg-white cursor-pointer hover:border-gray-300 transition-colors"
              style={{ backgroundImage: `url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20stroke%3D%22%238895A6%22%20stroke-width%3D%222%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center" }}
            >
              <option value="">Any License</option>
              <option value="commercial">Commercial Available</option>
            </select>

            <select
              value={params.sort}
              onChange={(e) => setParams((p) => ({ ...p, sort: e.target.value, page: 1 }))}
              className="px-4 py-2 rounded-xl border border-gray-200 text-[13px] font-bold text-[#0F172A] focus:outline-none appearance-none pr-8 relative bg-white cursor-pointer hover:border-gray-300 transition-colors"
              style={{ backgroundImage: `url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20stroke%3D%22%238895A6%22%20stroke-width%3D%222%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center" }}
            >
              <option value="popular">Most Popular</option>
              <option value="new">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        {!loading && (
          <p className="text-[13px] text-[#8895A6] font-medium mb-4 ml-1">
            Showing {currentCount} of {totalCount} sketchbooks
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-indigo-500" />
          </div>
        ) : currentCount === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
            <h3 className="text-[20px] font-bold text-[#0F172A] mb-2">No sketchbooks found</h3>
            <p className="text-[#8895A6] text-[14px]">Try adjusting your search terms or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {data.data.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {data.meta && data.meta.last_page > 1 && (
          <div className="flex justify-center mt-12 gap-2">
            <button
              disabled={params.page === 1}
              onClick={() => setParams(p => ({ ...p, page: p.page - 1 }))}
              className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#0F172A] hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="flex items-center px-4 text-[13px] font-bold text-[#8895A6]">
              Page {data.meta.current_page} of {data.meta.last_page}
            </span>
            <button
              disabled={params.page === data.meta.last_page}
              onClick={() => setParams(p => ({ ...p, page: p.page + 1 }))}
              className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#0F172A] hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default MarketplaceBrowse;
