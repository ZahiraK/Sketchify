import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, BookOpen, Loader2, Plus, Tag, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import { formatCurrency } from "../../utils/currency";

function CoverThumb({ sketchbook, brand, size = "sm" }) {
  const cover = sketchbook.cover?.image ? getImageUrl(sketchbook.cover.image) : null;
  const color = sketchbook.cover?.color || brand;
  const cls = size === "lg" ? "w-16 h-20 rounded-xl" : "w-11 h-14 rounded-lg";

  return cover ? (
    <img
      src={cover}
      alt=""
      className={`${cls} object-cover shrink-0 border border-gray-100`}
    />
  ) : (
    <div className={`${cls} shrink-0`} style={{ backgroundColor: color }} />
  );
}

/**
 * Full marketplace listing flow:
 * choose → pick → price → publish  |  edit prices  |  confirm unlist
 */
export default function ListOnMarketplaceModal({
  open,
  onClose,
  brand = "#6366F1",
  readyBooks = [],
  atListingLimit = false,
  isPro = false,
  listingsCount = 0,
  onListed,
  onUnlisted,
  initialSketchbook = null,
  initialStep = "choose",
}) {
  const navigate = useNavigate();
  const [step, setStep] = useState(initialStep);
  const [selected, setSelected] = useState(initialSketchbook);
  const [pricePersonal, setPricePersonal] = useState("");
  const [priceCommercial, setPriceCommercial] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(selected?.is_for_sale ?? initialSketchbook?.is_for_sale);

  useEffect(() => {
    if (!open) return;
    const book = initialSketchbook;
    const startStep = book?.is_for_sale ? "price" : book ? "price" : initialStep;
    setStep(startStep);
    setSelected(book);
    setPricePersonal(book?.price_personal?.toString() || "");
    setPriceCommercial(book?.price_commercial?.toString() || "");
    setDescription(book?.marketplace_description || "");
  }, [open, initialSketchbook, initialStep]);

  if (!open) return null;

  const close = () => {
    if (submitting) return;
    onClose();
  };

  const handleCreateNew = () => {
    close();
    navigate("/artist/sketchbooks/create?forListing=1");
  };

  const handlePick = (book) => {
    setSelected(book);
    setPricePersonal(book.price_personal?.toString() || "");
    setPriceCommercial(book.price_commercial?.toString() || "");
    setDescription(book.marketplace_description || "");
    setStep("price");
  };

  const handleSubmit = async () => {
    if (!selected?.id || !pricePersonal) return;

    setSubmitting(true);
    try {
      const res = await axiosInstance.post(`/artist/sketchbooks/${selected.id}/list`, {
        price_personal: pricePersonal,
        price_commercial: priceCommercial || null,
        marketplace_description: description,
      });
      toast.success(isEditing ? "Listing updated" : "Listed on the marketplace!");
      onListed?.(res.data.sketchbook, { wasEditing: isEditing });
      close();
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.upgrade) {
        toast.error("Free listing limit reached. Upgrade to Pro.", { duration: 4000 });
      } else {
        toast.error(err.response?.data?.message || "Failed to save listing");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnlist = async () => {
    if (!selected?.id) return;

    setSubmitting(true);
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${selected.id}/list`);
      toast.success("Removed from marketplace");
      onUnlisted?.(selected);
      close();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove listing");
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    step === "choose"
      ? "List on Marketplace"
      : step === "pick"
        ? "Choose a sketchbook"
        : step === "unlist"
          ? "Remove listing"
          : isEditing
            ? "Edit listing"
            : "Set listing prices";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        aria-label="Close"
        onClick={close}
      />

      <div className="relative bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8895A6]">
              Marketplace
            </p>
            <h3 className="text-[18px] font-bold text-[#0F172A]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={submitting}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center disabled:opacity-50"
          >
            <X size={18} className="text-[#64748B]" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-5">
          {atListingLimit && !isEditing && step !== "choose" && step !== "unlist" && (
            <div className="mb-4 rounded-xl bg-amber-50 border border-amber-100 px-4 py-3 text-[12px] text-amber-800">
              You&apos;ve reached the free listing limit. Unlist one or upgrade to Pro.
            </div>
          )}

          {step === "choose" && (
            <div className="grid gap-3">
              <p className="text-[13px] text-[#64748B] mb-1">
                Sell download licenses for a sketchbook. Reading stays free for everyone.
              </p>

              <button
                type="button"
                disabled={atListingLimit}
                onClick={() =>
                  readyBooks.length
                    ? setStep("pick")
                    : toast("No eligible sketchbooks yet — create one first")
                }
                className="flex items-start gap-4 p-4 rounded-2xl border-2 border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: brand }}
                >
                  <BookOpen size={20} />
                </div>
                <div>
                  <p className="font-bold text-[15px] text-[#0F172A]">List existing sketchbook</p>
                  <p className="text-[12px] text-[#8895A6] mt-1">
                    Pick a public sketchbook with at least 5 pages
                    {readyBooks.length > 0 && (
                      <span className="font-semibold text-indigo-600"> · {readyBooks.length} ready</span>
                    )}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={atListingLimit}
                onClick={handleCreateNew}
                className="flex items-start gap-4 p-4 rounded-2xl border-2 border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-[#0F172A] text-white">
                  <Plus size={20} />
                </div>
                <div>
                  <p className="font-bold text-[15px] text-[#0F172A]">Create new sketchbook</p>
                  <p className="text-[12px] text-[#8895A6] mt-1">
                    Build a new collection, then publish your marketplace listing
                  </p>
                </div>
              </button>
            </div>
          )}

          {step === "pick" && (
            <div className="space-y-2">
              {readyBooks.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-[13px] text-[#64748B] mb-4">No sketchbooks meet listing rules yet.</p>
                  <button
                    type="button"
                    onClick={handleCreateNew}
                    className="text-[13px] font-bold text-indigo-600"
                  >
                    Create a new sketchbook →
                  </button>
                </div>
              ) : (
                readyBooks.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => handlePick(book)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-gray-50 transition-all text-left"
                  >
                    <CoverThumb sketchbook={book} brand={brand} />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[14px] text-[#0F172A] truncate">{book.title}</p>
                      <p className="text-[12px] text-[#8895A6]">{book.page_count} pages · Public</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {step === "price" && selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-gray-100">
                <CoverThumb sketchbook={selected} brand={brand} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-[14px] text-[#0F172A] truncate">{selected.title}</p>
                  </div>
                  <p className="text-[12px] text-[#8895A6]">{selected.page_count} pages · Public</p>
                </div>
              </div>

              {!isPro && !isEditing && (
                <p className="text-[11px] text-[#64748B] bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                  Free seller: {listingsCount}/2 listings · 20% platform fee. Pro gets 15% and unlimited listings.
                </p>
              )}

              <div>
                <label className="block text-[12px] font-bold text-[#475569] mb-1.5">
                  Personal license price (USD) *
                </label>
                <input
                  type="number"
                  min="0.99"
                  step="0.01"
                  value={pricePersonal}
                  onChange={(e) => setPricePersonal(e.target.value)}
                  placeholder="e.g. 49"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="text-[11px] text-[#94A3B8] mt-1.5">Personal use, study, and non-commercial fan art.</p>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#475569] mb-1.5">
                  Commercial license (USD, optional)
                </label>
                <input
                  type="number"
                  min="0.99"
                  step="0.01"
                  value={priceCommercial}
                  onChange={(e) => setPriceCommercial(e.target.value)}
                  placeholder="e.g. 99"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="text-[11px] text-[#94A3B8] mt-1.5">Must be equal to or higher than personal price.</p>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#475569] mb-1.5">
                  Marketplace description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What buyers get with the download..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
                />
              </div>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => setStep("unlist")}
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-[12px] font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 size={14} />
                  Remove from marketplace
                </button>
              )}
            </div>
          )}

          {step === "unlist" && selected && (
            <div className="text-center py-2">
              <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={26} className="text-red-500" />
              </div>
              <p className="font-bold text-[16px] text-[#0F172A] mb-2">Remove this listing?</p>
              <p className="text-[13px] text-[#64748B] max-w-sm mx-auto leading-relaxed mb-4">
                <strong className="text-[#0F172A]">{selected.title}</strong> will no longer appear on the public
                marketplace. Existing buyers keep their downloads and licenses.
              </p>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-gray-100 text-left">
                <CoverThumb sketchbook={selected} brand={brand} />
                <div className="min-w-0">
                  <p className="font-bold text-[13px] text-[#0F172A] truncate">{selected.title}</p>
                  <p className="text-[12px] text-[#8895A6]">
                    {formatCurrency(selected.price_personal)} personal
                    {selected.price_commercial ? ` · ${formatCurrency(selected.price_commercial)} commercial` : ""}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 shrink-0">
          {step === "price" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (isEditing) close();
                  else setStep(initialSketchbook && !initialSketchbook.is_for_sale ? "pick" : "choose");
                }}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-[13px] font-bold text-[#64748B]"
              >
                {isEditing ? "Cancel" : "Back"}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !pricePersonal || (atListingLimit && !isEditing)}
                className="flex-1 py-3 rounded-xl text-white text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: brand }}
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    <Tag size={14} /> {isEditing ? "Update listing" : "Publish listing"}
                  </>
                )}
              </button>
            </>
          ) : step === "unlist" ? (
            <>
              <button
                type="button"
                onClick={() => setStep("price")}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-[13px] font-bold text-[#64748B]"
              >
                Keep listed
              </button>
              <button
                type="button"
                onClick={handleUnlist}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-red-700"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    <Trash2 size={14} /> Remove listing
                  </>
                )}
              </button>
            </>
          ) : step === "pick" ? (
            <>
              <button
                type="button"
                onClick={() => setStep("choose")}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-[13px] font-bold text-[#64748B]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleCreateNew}
                className="flex-1 py-3 rounded-xl text-[13px] font-bold text-indigo-600"
              >
                Create new instead
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={close}
              className="w-full py-3 rounded-xl border border-gray-200 text-[13px] font-bold text-[#64748B]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
