import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  LayoutGrid,
  List as ListIcon,
  MoreVertical,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import LibraryCard from "../../components/UserLanding/LibraryCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";

const LibraryListView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const menuRef = useRef(null);

  const [listDetails, setListDetails] = useState(null);
  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    fetchListDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchListDetails = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/library-lists/${id}`);
      setListDetails(res.data.list);
      setSketchbooks(res.data.sketchbooks.data);
    } catch (err) {
      toast.error(t("library.list_load_error") || "Failed to load list");
      navigate("/library?tab=lists");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (sketchbookId) => {
    const previous = sketchbooks;
    setSketchbooks((prev) => prev.filter((s) => s.id !== sketchbookId));
    try {
      await axiosInstance.delete(`/library-lists/${id}/items/${sketchbookId}`);
      toast.success(t("library.removed_from_list") || "Removed from list");
    } catch (err) {
      setSketchbooks(previous);
      toast.error(t("library.remove_from_list_error") || "Failed to remove item");
    }
  };

  const handleDeleteList = () => {
    if (!listDetails) return;
    const listId = listDetails.id;
    setConfirmDelete(false);
    navigate("/library?tab=lists");
    toast.success(t("library.list_deleted") || "List deleted");
    axiosInstance.delete(`/library-lists/${listId}`).catch(() => {
      toast.error(t("library.list_delete_error") || "Failed to delete list");
    });
  };

  const itemLabel =
    sketchbooks.length === 1
      ? t("library.one_item") || "1 item"
      : t("library.items_count", { count: sketchbooks.length }) ||
        `${sketchbooks.length} items`;

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-12">
        <button
          onClick={() => navigate("/library?tab=lists")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#6f63ff] transition-colors mb-5"
        >
          <ChevronLeft size={15} />
          {t("library.back_to_library") || "Back to Library"}
        </button>

        {loading ? (
          <div>
            <div className="h-9 w-56 bg-gray-200 animate-pulse rounded-lg mb-6" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <SketchbookCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm mb-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-gray-900 truncate">
                    {listDetails?.name}
                  </h1>
                  <p className="mt-1 text-sm text-gray-400">{itemLabel}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {sketchbooks.length > 0 && (
                    <div className="hidden sm:flex items-center rounded-full border border-gray-200 bg-[#F9FAFB] p-0.5">
                      <button
                        type="button"
                        onClick={() => setView("grid")}
                        className={`p-2 rounded-full transition-all ${
                          view === "grid"
                            ? "bg-white text-[#6f63ff] shadow-sm"
                            : "text-gray-400 hover:text-gray-600"
                        }`}
                        aria-label="Grid view"
                      >
                        <LayoutGrid size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setView("list")}
                        className={`p-2 rounded-full transition-all ${
                          view === "list"
                            ? "bg-white text-[#6f63ff] shadow-sm"
                            : "text-gray-400 hover:text-gray-600"
                        }`}
                        aria-label="List view"
                      >
                        <ListIcon size={15} />
                      </button>
                    </div>
                  )}

                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      onClick={() => setMenuOpen((v) => !v)}
                      className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:text-gray-800 hover:border-gray-300 transition-all"
                      aria-label="List options"
                    >
                      <MoreVertical size={16} />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 top-full mt-1.5 bg-white border border-gray-100 rounded-xl shadow-xl py-1 min-w-[150px] z-20">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            setConfirmDelete(true);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors text-left"
                        >
                          <Trash2 size={14} />
                          {t("library.delete_list") || "Delete list"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {sketchbooks.length > 0 ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
                    : "flex flex-col gap-3"
                }
              >
                {sketchbooks.map((sb) => (
                  <LibraryCard
                    key={sb.id}
                    sketchbook={sb}
                    onUnsave={handleRemove}
                    overrideUnsaveLabel={t("library.remove_from_list") || "Remove from list"}
                    onOpen={(book) => navigateToSketchbook(navigate, book)}
                  />
                ))}
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-gray-400">
                {t("library.list_empty_title") || "This list is empty"}
              </p>
            )}
          </>
        )}
      </main>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-6 pt-6 gap-4">
              <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
              >
                <X size={15} />
              </button>
            </div>
            <div className="px-6 py-3 pb-5">
              <h2 className="text-base font-bold text-gray-900 mb-1">
                {t("library.delete_list_title") || "Delete this list?"}
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("library.delete_list_message", { name: listDetails?.name }) ||
                  "This list will be removed. Your liked sketchbooks won't be affected."}
              </p>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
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
    </div>
  );
};

export default LibraryListView;
