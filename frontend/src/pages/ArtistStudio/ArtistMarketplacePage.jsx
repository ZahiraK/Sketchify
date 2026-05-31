import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import { updateUser } from "../../features/authSlice";
import ListOnMarketplaceModal from "../../components/ArtistStudio/ListOnMarketplaceModal";
import { formatCurrency } from "../../utils/currency";

const MIN_PAGES = 5;
const TABS = [
  { id: "listed", label: "Listed" },
  { id: "ready", label: "Ready to list" },
  { id: "blocked", label: "Not eligible" },
];

function CoverImage({ sketchbook, brand, className = "" }) {
  const cover = sketchbook.cover?.image ? getImageUrl(sketchbook.cover.image) : null;
  const color = sketchbook.cover?.color || brand;

  if (cover) {
    return (
      <img
        src={cover}
        alt=""
        className={`object-cover ${className}`}
      />
    );
  }

  return <div className={className} style={{ backgroundColor: color }} />;
}

function ListedCard({ book, username, brand, onEdit, onUnlist, onManage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const menuBtnRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menuOpen]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    const rect = menuBtnRef.current?.getBoundingClientRect();
    if (rect) {
      const menuWidth = 176;
      const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
      setMenuPos({ top: rect.bottom + 6, left });
    }
    setMenuOpen(true);
  };

  return (
    <article className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden rounded-t-2xl">
        <CoverImage
          sketchbook={book}
          brand={brand}
          className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        {book.is_marketplace_boosted && (
          <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-black/75 text-white text-[10px] font-bold flex items-center gap-1">
            <Sparkles size={10} className="text-amber-400" /> Pro boost
          </span>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="font-bold text-white text-[15px] truncate drop-shadow-sm">{book.title}</p>
          <p className="text-white/80 text-[12px]">{book.page_count} pages</p>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#0F172A]">
              {formatCurrency(book.price_personal)}
              <span className="text-[#8895A6] font-medium"> personal</span>
            </p>
            {book.price_commercial && (
              <p className="text-[12px] text-[#64748B] mt-0.5">
                {formatCurrency(book.price_commercial)} commercial
              </p>
            )}
          </div>
          {(book.total_sales ?? 0) > 0 && (
            <span className="shrink-0 px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              {book.total_sales} sale{book.total_sales !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {book.marketplace_description && (
          <p className="text-[12px] text-[#64748B] line-clamp-2 mb-4 leading-relaxed">
            {book.marketplace_description}
          </p>
        )}

        <div className="flex items-center gap-2">
          {username && (
            <a
              href={`/marketplace/${username}/${book.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-bold text-[#475569] border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              View listing <ExternalLink size={12} />
            </a>
          )}
          <button
            type="button"
            onClick={() => onEdit(book)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-bold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: brand }}
          >
            <Pencil size={12} /> Edit
          </button>
          <div className="relative shrink-0">
            <button
              ref={menuBtnRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-[#64748B] hover:bg-gray-50"
              aria-label="More actions"
            >
              <MoreHorizontal size={16} />
            </button>
            {menuOpen &&
              createPortal(
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-[200]"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div
                    className="fixed z-[201] w-44 py-1 bg-white rounded-xl border border-gray-100 shadow-xl"
                    style={{ top: menuPos.top, left: menuPos.left }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onManage(book);
                      }}
                      className="w-full px-3 py-2.5 text-left text-[12px] font-semibold text-[#475569] hover:bg-gray-50"
                    >
                      Manage sketchbook
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onUnlist(book);
                      }}
                      className="w-full px-3 py-2.5 text-left text-[12px] font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <Trash2 size={13} /> Remove listing
                    </button>
                  </div>
                </>,
                document.body,
              )}
          </div>
        </div>
      </div>
    </article>
  );
}

function SketchbookRow({ book, brand, mode, onList, onManage }) {
  return (
    <div className="flex items-center gap-3 sm:gap-4 px-4 py-3.5 hover:bg-gray-50/80 transition-colors">
      <CoverImage
        sketchbook={book}
        brand={brand}
        className="w-11 h-14 rounded-lg shrink-0 border border-gray-100"
      />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-[14px] text-[#0F172A] truncate">{book.title}</p>
        <p className="text-[12px] text-[#8895A6] mt-0.5 truncate">
          {book.page_count} pages
          {mode === "ready" && " · Public · meets listing rules"}
          {mode === "blocked" && book.reasons?.length > 0 && (
            <span className="text-amber-600"> · {book.reasons.join(" · ")}</span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {mode === "ready" && (
          <button
            type="button"
            onClick={() => onList(book)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-bold text-white"
            style={{ backgroundColor: brand }}
          >
            List now <ArrowRight size={12} />
          </button>
        )}
        {mode === "blocked" && (
          <button
            type="button"
            onClick={() => onManage(book)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-semibold text-[#64748B] hover:bg-gray-50 border border-gray-100"
          >
            Fix issues <ArrowRight size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

const ArtistMarketplacePage = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useSelector((state) => state.auth?.user);
  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("listed");
  const [listModalOpen, setListModalOpen] = useState(false);
  const [listModalBook, setListModalBook] = useState(null);
  const [listModalStep, setListModalStep] = useState("choose");
  const [unlistTarget, setUnlistTarget] = useState(null);
  const [unlisting, setUnlisting] = useState(false);

  const isPro = user?.account_plan === "premium";
  const listingLimit = isPro ? null : 2;

  const loadSketchbooks = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadSketchbooks();
  }, [loadSketchbooks]);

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
      if (book.is_archived) reasons.push("Archived");

      if (reasons.length === 0) readyItems.push(book);
      else blockedItems.push({ ...book, reasons });
    }

    return { listed: listedItems, ready: readyItems, blocked: blockedItems };
  }, [sketchbooks]);

  const atListingLimit = !isPro && listed.length >= (listingLimit ?? 0);

  const syncListingCount = useCallback(
    (count) => {
      dispatch(updateUser({ marketplace_listings_count: count }));
    },
    [dispatch],
  );

  const openListModal = useCallback(
    (book = null, step = "choose") => {
      if (atListingLimit && !book?.is_for_sale) {
        toast.error("Listing limit reached. Unlist one or upgrade to Pro.");
        return;
      }
      setListModalBook(book);
      setListModalStep(book ? "price" : step);
      setListModalOpen(true);
    },
    [atListingLimit],
  );

  const openEditModal = useCallback((book) => {
    setListModalBook(book);
    setListModalStep("price");
    setListModalOpen(true);
  }, []);

  const openUnlistConfirm = useCallback((book) => {
    setUnlistTarget(book);
  }, []);

  const handleUnlist = async () => {
    if (!unlistTarget?.id) return;

    setUnlisting(true);
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${unlistTarget.id}/list`);
      toast.success("Removed from marketplace");
      const nextCount = Math.max(0, (user?.marketplace_listings_count ?? listed.length) - 1);
      syncListingCount(nextCount);
      setUnlistTarget(null);
      await loadSketchbooks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove listing");
    } finally {
      setUnlisting(false);
    }
  };

  useEffect(() => {
    const listId = searchParams.get("listSketchbook");
    const openList = searchParams.get("openList") === "1";

    if (openList && !loading) {
      openListModal();
      searchParams.delete("openList");
      setSearchParams(searchParams, { replace: true });
      return;
    }

    if (!listId || loading) return;

    const book = sketchbooks.find((b) => String(b.id) === String(listId));
    if (!book) return;

    if (book.is_for_sale) {
      openEditModal(book);
    } else if (book.visibility === "public" && (book.page_count ?? 0) >= MIN_PAGES) {
      openListModal(book, "price");
    } else {
      toast(
        `Add more pages (${book.page_count ?? 0}/${MIN_PAGES} min) or set visibility to public before listing.`,
        { icon: "ℹ️" },
      );
      navigate(`/artist/sketchbooks/${book.id}?list=1`);
    }

    searchParams.delete("listSketchbook");
    setSearchParams(searchParams, { replace: true });
  }, [
    searchParams,
    sketchbooks,
    loading,
    navigate,
    setSearchParams,
    openListModal,
    openEditModal,
  ]);

  const handleListed = (sketchbook, { wasEditing } = {}) => {
    if (!wasEditing) {
      syncListingCount((user?.marketplace_listings_count ?? listed.length) + 1);
    }
    loadSketchbooks();
    setTab("listed");
  };

  const handleUnlistedFromModal = () => {
    syncListingCount(Math.max(0, (user?.marketplace_listings_count ?? listed.length) - 1));
    loadSketchbooks();
    setTab("ready");
  };

  const tabData = { listed, ready, blocked };
  const activeList = tabData[tab] ?? [];

  const emptyCopy = {
    listed: {
      title: "No listings yet",
      body: "List a sketchbook to start selling PDF/ZIP downloads and licenses. Fans can still read online for free.",
    },
    ready: {
      title: "Nothing ready to list",
      body: `Sketchbooks must be public with at least ${MIN_PAGES} pages.`,
    },
    blocked: {
      title: "All sketchbooks are eligible or already listed",
      body: "Sketchbooks that don't meet listing rules appear here with what to fix.",
    },
  };

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-5xl mx-auto w-full">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
            Artist Studio
          </p>
          <h2 className="text-[24px] md:text-[28px] font-bold text-[#0F172A] tracking-tight">
            Marketplace Listings
          </h2>
          <p className="text-[#8895A6] text-[13px] mt-2 max-w-xl leading-relaxed">
            Manage what you sell. List sketchbooks, set license prices, edit listings, or remove them anytime.
            Revenue analytics live in{" "}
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
        <button
          type="button"
          onClick={() => openListModal()}
          disabled={atListingLimit}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-[13px] font-bold shrink-0 disabled:opacity-50 shadow-sm hover:opacity-95 transition-opacity"
          style={{ backgroundColor: brand }}
        >
          <Plus size={16} />
          New listing
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Listed", value: listed.length, sub: listingLimit != null ? `${listingLimit} max (free)` : "Unlimited (Pro)" },
          { label: "Ready to list", value: ready.length, sub: "Eligible now" },
          { label: "Platform fee", value: isPro ? "15%" : "20%", sub: isPro ? "Pro seller" : "Free seller" },
          { label: "Need fixes", value: blocked.length, sub: "Not eligible yet" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white px-4 py-3.5 shadow-sm"
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8]">{stat.label}</p>
            <p className="text-[22px] font-bold text-[#0F172A] mt-1">{stat.value}</p>
            <p className="text-[11px] text-[#8895A6] mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      {!isPro && atListingLimit && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-amber-50 border border-amber-100 px-4 py-3.5">
          <p className="text-[12px] text-amber-800 leading-relaxed">
            <span className="font-bold">Listing limit reached.</span> Remove a listing or upgrade to Pro for unlimited listings and a lower fee.
          </p>
          <button
            type="button"
            onClick={() => navigate("/artist/pro")}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-900 text-white text-[11px] font-bold"
          >
            Upgrade
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex border border-gray-100 rounded-xl bg-white p-1 gap-1 shadow-sm overflow-x-auto">
          {TABS.map(({ id, label }) => {
            const count = tabData[id]?.length ?? 0;
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-lg text-[12px] font-bold whitespace-nowrap transition-colors ${
                  active ? "text-white shadow-sm" : "text-[#64748B] hover:bg-gray-50"
                }`}
                style={active ? { backgroundColor: brand } : undefined}
              >
                {label}
                <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md ${active ? "bg-white/20" : "bg-gray-100"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <Link
          to="/marketplace"
          target="_blank"
          className="text-[12px] font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1.5"
        >
          Preview public marketplace <ExternalLink size={12} />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="animate-spin text-indigo-500" />
        </div>
      ) : activeList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
            {tab === "listed" ? (
              <ShoppingBag size={24} className="text-gray-300" />
            ) : (
              <BookOpen size={24} className="text-gray-300" />
            )}
          </div>
          <p className="font-bold text-[16px] text-[#0F172A] mb-2">{emptyCopy[tab].title}</p>
          <p className="text-[13px] text-[#8895A6] max-w-md mx-auto leading-relaxed">{emptyCopy[tab].body}</p>
          {tab === "listed" && (
            <button
              type="button"
              onClick={() => openListModal()}
              disabled={atListingLimit}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-[13px] font-bold disabled:opacity-50"
              style={{ backgroundColor: brand }}
            >
              <Plus size={14} /> Create your first listing
            </button>
          )}
          {tab === "listed" && ready.length > 0 && (
            <button
              type="button"
              onClick={() => setTab("ready")}
              className="mt-4 block mx-auto text-[13px] font-bold text-indigo-600 hover:text-indigo-800"
            >
              {ready.length} sketchbook{ready.length !== 1 ? "s" : ""} ready to list →
            </button>
          )}
        </div>
      ) : tab === "listed" ? (
        <div className="grid sm:grid-cols-2 gap-4 md:gap-5">
          {activeList.map((book) => (
            <ListedCard
              key={book.id}
              book={book}
              username={user?.username}
              brand={brand}
              onEdit={openEditModal}
              onUnlist={openUnlistConfirm}
              onManage={(b) => navigate(`/artist/sketchbooks/${b.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-50">
          {activeList.map((book) => (
            <SketchbookRow
              key={book.id}
              book={book}
              brand={brand}
              mode={tab}
              onList={openListModal}
              onManage={(b) => navigate(`/artist/sketchbooks/${b.id}`)}
            />
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl bg-gradient-to-br from-[#F8FAFC] to-indigo-50/40 border border-gray-100 px-5 py-4">
        <p className="text-[13px] font-bold text-[#0F172A] mb-1">How the marketplace works</p>
        <ol className="text-[12px] text-[#64748B] space-y-1 list-decimal list-inside leading-relaxed">
          <li>Choose an existing sketchbook or create a new one (public, 5+ pages).</li>
          <li>Set personal and optional commercial license prices in USD.</li>
          <li>Buyers read all pages free online — purchase unlocks PDF/ZIP + license.</li>
          <li>Edit prices anytime or remove a listing without deleting the sketchbook.</li>
        </ol>
      </div>

      <ListOnMarketplaceModal
        open={listModalOpen}
        onClose={() => {
          setListModalOpen(false);
          setListModalBook(null);
        }}
        brand={brand}
        readyBooks={ready}
        atListingLimit={atListingLimit}
        isPro={isPro}
        listingsCount={user?.marketplace_listings_count ?? listed.length}
        onListed={handleListed}
        onUnlisted={handleUnlistedFromModal}
        initialSketchbook={listModalBook}
        initialStep={listModalStep}
      />

      {unlistTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            aria-label="Close"
            onClick={() => !unlisting && setUnlistTarget(null)}
          />
          <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-4">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h3 className="text-[18px] font-bold text-[#0F172A] mb-2">Remove from marketplace?</h3>
            <p className="text-[13px] text-[#64748B] leading-relaxed mb-5">
              <strong className="text-[#0F172A]">{unlistTarget.title}</strong> will be hidden from the public
              marketplace. The sketchbook stays in your studio and existing buyers keep their downloads.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setUnlistTarget(null)}
                disabled={unlisting}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-[13px] font-bold text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUnlist}
                disabled={unlisting}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {unlisting ? <Loader2 size={16} className="animate-spin" /> : "Remove listing"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ArtistMarketplacePage;
