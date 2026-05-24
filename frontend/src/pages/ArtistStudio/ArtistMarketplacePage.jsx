import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Loader2,
  Pencil,
  ShoppingBag,
} from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";

const MIN_PAGES = 5;
const TABS = [
  { id: "listed", label: "Listed" },
  { id: "ready", label: "Ready to list" },
  { id: "blocked", label: "Not eligible" },
];

function CoverThumb({ sketchbook, size = "md" }) {
  const cover = sketchbook.cover?.image ? getImageUrl(sketchbook.cover.image) : null;
  const color = sketchbook.cover?.color || "#6366F1";
  const cls = size === "sm" ? "w-10 h-12 rounded-lg" : "w-14 h-[4.5rem] rounded-xl";

  return cover ? (
    <img src={cover} alt="" className={`${cls} object-cover shrink-0 border border-gray-100`} />
  ) : (
    <div className={`${cls} shrink-0`} style={{ backgroundColor: color }} />
  );
}

function RowActions({ book, username, brand, mode }) {
  const navigate = useNavigate();

  if (mode === "listed") {
    return (
      <div className="flex items-center gap-2 shrink-0">
        {username && (
          <a
            href={`/marketplace/${username}/${book.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-semibold text-[#64748B] hover:bg-gray-50 border border-gray-100"
          >
            View listing <ExternalLink size={12} />
          </a>
        )}
        <button
          type="button"
          onClick={() => navigate(`/artist/sketchbooks/${book.id}`)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-bold text-white"
          style={{ backgroundColor: brand }}
        >
          <Pencil size={12} /> Edit
        </button>
      </div>
    );
  }

  if (mode === "ready") {
    return (
      <button
        type="button"
        onClick={() => navigate(`/artist/sketchbooks/${book.id}?list=1`)}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-bold text-white shrink-0"
        style={{ backgroundColor: brand }}
      >
        Set prices <ArrowRight size={12} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/artist/sketchbooks/${book.id}`)}
      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-semibold text-[#64748B] hover:bg-gray-50 shrink-0"
    >
      Open <ArrowRight size={12} />
    </button>
  );
}

function SketchbookRow({ book, username, brand, mode }) {
  return (
    <div className="flex items-center gap-3 sm:gap-4 px-4 py-3 hover:bg-gray-50/80 transition-colors">
      <CoverThumb sketchbook={book} />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-[14px] text-[#0F172A] truncate">{book.title}</p>
        <p className="text-[12px] text-[#8895A6] mt-0.5 truncate">
          {book.page_count} pages
          {mode === "listed" && (
            <>
              {" · "}
              MAD {book.price_personal} personal
              {book.price_commercial ? ` · MAD ${book.price_commercial} commercial` : ""}
            </>
          )}
          {mode === "listed" && book.total_sales > 0 && (
            <> · {book.total_sales} sale{book.total_sales !== 1 ? "s" : ""}</>
          )}
          {mode === "ready" && " · Public · meets listing rules"}
          {mode === "blocked" && book.reasons?.length > 0 && (
            <span className="text-amber-600"> · {book.reasons.join(" · ")}</span>
          )}
        </p>
      </div>
      <RowActions book={book} username={username} brand={brand} mode={mode} />
    </div>
  );
}

const ArtistMarketplacePage = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("listed");

  const isPro = user?.account_plan === "premium";
  const listingLimit = isPro ? null : 2;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/artist/sketchbooks", {
          params: { per_page: 100, sort: "newest" },
        });
        setSketchbooks(res.data?.data ?? []);
      } catch {
        toast.error("Failed to load sketchbooks");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const { listed, ready, blocked } = useMemo(() => {
    const listedItems = [];
    const readyItems = [];
    const blockedItems = [];

    for (const book of sketchbooks) {
      if (book.is_for_sale) {
        listedItems.push(book);
        continue;
      }

      const reasons = [];
      if (book.visibility !== "public") reasons.push("Must be public");
      if ((book.page_count ?? 0) < MIN_PAGES) {
        reasons.push(`${book.page_count ?? 0}/${MIN_PAGES} pages`);
      }

      if (reasons.length === 0) readyItems.push(book);
      else blockedItems.push({ ...book, reasons });
    }

    return { listed: listedItems, ready: readyItems, blocked: blockedItems };
  }, [sketchbooks]);

  const atListingLimit = !isPro && listed.length >= (listingLimit ?? 0);

  const tabData = { listed, ready, blocked };
  const activeList = tabData[tab] ?? [];

  const emptyCopy = {
    listed: {
      title: "No sketchbooks listed yet",
      body: "When you list a sketchbook, it appears here. Buyers can read it free online and purchase downloads.",
    },
    ready: {
      title: "Nothing ready to list",
      body: `Sketchbooks need to be public with at least ${MIN_PAGES} pages.`,
    },
    blocked: {
      title: "All sketchbooks are eligible or already listed",
      body: "Sketchbooks that fail listing rules will show up here.",
    },
  };

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-4xl mx-auto w-full">
      {/* Header — listing manager, not analytics */}
      <div className="mb-6">
        <h2 className="text-[22px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
          My Listings
        </h2>
        <p className="text-[#8895A6] text-[13px] mt-1 max-w-lg">
          Choose sketchbooks to sell on the marketplace. Revenue and charts live in{" "}
          <button
            type="button"
            onClick={() => navigate("/artist/sales")}
            className="font-semibold text-[#0F172A] underline underline-offset-2 hover:text-indigo-600"
          >
            Sales
          </button>
          .
        </p>
      </div>

      {/* Seller status — one line, not dashboard KPIs */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
          <span className="font-bold text-[#0F172A]">
            {listed.length} listed
            {listingLimit != null && (
              <span className="font-medium text-[#8895A6]"> / {listingLimit} max</span>
            )}
          </span>
          <span className="text-[#CBD5E1] hidden sm:inline">|</span>
          <span className="text-[#64748B]">{isPro ? "15% platform fee (Pro)" : "20% platform fee"}</span>
          <span className="text-[#CBD5E1] hidden sm:inline">|</span>
          <span className="text-[#64748B]">{ready.length} ready to list</span>
        </div>
        <Link
          to="/marketplace"
          target="_blank"
          className="text-[12px] font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
        >
          Preview public marketplace <ExternalLink size={12} />
        </Link>
      </div>

      {!isPro && atListingLimit && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-amber-50 border border-amber-100 px-4 py-3">
          <p className="text-[12px] text-amber-800">
            <span className="font-bold">Listing limit reached.</span> Unlist one or upgrade to Pro for unlimited listings.
          </p>
          <button
            type="button"
            onClick={() => navigate("/artist/pro")}
            className="shrink-0 text-[12px] font-bold text-amber-900 underline"
          >
            Upgrade
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={28} className="animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 px-2 pt-2 gap-1">
            {TABS.map(({ id, label }) => {
              const count = tabData[id]?.length ?? 0;
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`px-4 py-2.5 rounded-t-xl text-[13px] font-bold transition-colors ${
                    active
                      ? "bg-[#F8FAFC] text-[#0F172A] border border-gray-100 border-b-white -mb-px"
                      : "text-[#8895A6] hover:text-[#475569]"
                  }`}
                >
                  {label}
                  <span
                    className={`ml-1.5 text-[11px] px-1.5 py-0.5 rounded-md ${
                      active ? "bg-white text-[#64748B]" : "bg-gray-100 text-[#94A3B8]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* List */}
          {activeList.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                {tab === "listed" ? (
                  <ShoppingBag size={22} className="text-gray-300" />
                ) : (
                  <BookOpen size={22} className="text-gray-300" />
                )}
              </div>
              <p className="font-bold text-[15px] text-[#0F172A] mb-1">{emptyCopy[tab].title}</p>
              <p className="text-[13px] text-[#8895A6] max-w-sm mx-auto">{emptyCopy[tab].body}</p>
              {tab === "listed" && ready.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTab("ready")}
                  className="mt-4 text-[13px] font-bold text-indigo-600 hover:text-indigo-800"
                >
                  See {ready.length} ready to list →
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {activeList.map((book) => (
                <SketchbookRow
                  key={book.id}
                  book={book}
                  username={user?.username}
                  brand={brand}
                  mode={tab}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* How it works — short, once */}
      <div className="mt-6 rounded-xl bg-[#F8FAFC] border border-gray-100 px-4 py-3 text-[12px] text-[#64748B] leading-relaxed">
        <span className="font-bold text-[#475569]">How selling works:</span> List from a sketchbook’s overview
        (personal + optional commercial price) → buyers read all pages free → purchase includes PDF/ZIP download + license.
      </div>
    </main>
  );
};

export default ArtistMarketplacePage;
