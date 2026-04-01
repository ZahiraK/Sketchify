import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Upload, X, ImagePlus, BookOpen, Share2, Copy, Check, Edit3, Star, GripVertical, Trash2, ArrowLeft, Settings } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import ImageEditorModal from "../../components/ArtistStudio/CreateSketchbookWizard/ImageEditorModal";
import EditSketchbookModal from "../../components/ArtistStudio/EditSketchbookModal";

const fmt = (url) =>
  url && !url.startsWith("http") ? `http://127.0.0.1:8000/storage/${url}` : url;

// ── Share Button (copied-URL style) ──────────────────────────────────────────
const ShareMenu = ({ sketchbook, username, brand }) => {
  const [open, setOpen]   = useState(false);
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/profile/${username}/sketchbook/${sketchbook?.id}/read`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast.error("Could not copy"); }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-[13px] font-bold transition-all"
        style={{ borderColor: brand, color: brand, backgroundColor: `${brand}08` }}
      >
        <Share2 size={14} /> Share
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white border-2 rounded-xl px-3 py-1.5 shadow-md" style={{ borderColor: brand }}>
      <p className="text-[11px] text-gray-400 font-mono truncate max-w-[180px]">{url}</p>
      <button
        onClick={copy}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all flex-shrink-0 text-white"
        style={{ backgroundColor: copied ? "#22C55E" : brand }}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? "Copied!" : "Copy"}
      </button>
      <button onClick={() => setOpen(false)} className="text-gray-300 hover:text-gray-500 transition-colors ml-1">
        <X size={14} />
      </button>
    </div>
  );
};

// ── Page Slot ─────────────────────────────────────────────────────────────────
const PageSlot = ({ index, page, brand, onUpload, onEdit, onSetCover, onDelete, dragStart, dragEnter, dragEnd }) => {
  const fileRef = useRef(null);

  if (page) {
    const imgSrc = fmt(page.thumbnail || page.display || page.image_url_original);
    return (
      <div
        className="flex flex-col gap-1.5 group cursor-grab active:cursor-grabbing"
        draggable
        onDragStart={() => dragStart(index)}
        onDragEnter={() => dragEnter(index)}
        onDragEnd={dragEnd}
        onDragOver={(e) => e.preventDefault()}
      >
        <div
          className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-sm border-2 transition-all"
          style={{ borderColor: page.is_starred ? "#F59E0B" : "transparent" }}
        >
          {imgSrc ? (
            <img src={imgSrc} alt={`Page ${index + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <span className="text-gray-300 text-[11px] font-bold">No image</span>
            </div>
          )}

          {/* Drag handle */}
          <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/50 rounded-md p-1">
              <GripVertical size={11} className="text-white" />
            </div>
          </div>

          {/* Cover badge */}
          {page.is_starred && (
            <div className="absolute top-1.5 left-1.5 bg-amber-400 rounded-md px-1.5 py-0.5 flex items-center gap-0.5">
              <Star size={8} fill="white" className="text-white" />
              <span className="text-[8px] font-bold text-white">Cover</span>
            </div>
          )}

          {/* Processing spinner */}
          {page.ai_status === "processing" && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Hover actions */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-end justify-center pb-2 gap-1.5 opacity-0 group-hover:opacity-100">
            {/* Edit */}
            {imgSrc && onEdit && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEdit(page); }}
                title="Edit image"
                className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                style={{ color: brand }}
              >
                <Edit3 size={12} />
              </button>
            )}
            {/* Set cover */}
            {!page.is_starred && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onSetCover(page); }}
                title="Set as cover"
                className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-colors"
              >
                <Star size={12} className="text-amber-500" />
              </button>
            )}
            {/* Delete page */}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onDelete(page); }}
                title="Delete page"
                className="w-8 h-8 bg-red-500/90 rounded-lg flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <Trash2 size={12} className="text-white" />
              </button>
            )}
          </div>
        </div>
        <p className="text-[10px] text-[#8895A6] font-medium text-center">{index + 1}</p>
      </div>
    );
  }

  // Empty slot
  return (
    <div
      className="flex flex-col gap-1.5"
      onDragEnter={() => dragEnter(index)}
      onDragOver={(e) => e.preventDefault()}
    >
      <div
        onClick={() => fileRef.current?.click()}
        className="aspect-[3/4] rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-gray-300 transition-all bg-white"
      >
        <span className="text-[#CBD5E1] text-[16px] font-light mb-1">{String(index + 1).padStart(2, "0")}</span>
        <ImagePlus size={13} className="text-gray-300" />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onUpload(e.target.files[0], index)}
        />
      </div>
      <p className="text-[10px] text-[#CBD5E1] font-medium text-center">{index + 1}</p>
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const SketchbookOverview = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const user      = useSelector((state) => state.auth?.user);
  const brand     = user?.brand_color || "#6366F1";
  const uploadRef = useRef(null);

  const [sketchbook, setSketchbook]     = useState(null);
  const [pages, setPages]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [uploading, setUploading]       = useState(false);
  const [editingPage, setEditingPage]   = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const dragItem     = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get(`/artist/sketchbooks/${id}`);
        setSketchbook(res.data.sketchbook);
        setPages(res.data.pages || []);
      } catch {
        toast.error("Failed to load sketchbook");
        navigate("/artist/sketchbooks");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleDragStart = (i) => { dragItem.current = i; };
  const handleDragEnter = (i) => { dragOverItem.current = i; };

  const handleDragEnd = async () => {
    const from = dragItem.current;
    const to = dragOverItem.current;
    
    dragItem.current = null;
    dragOverItem.current = null;

    if (from === null || to === null || from === to) return;
    if (from >= pages.length || to >= pages.length) return; // Prevent dragging into empty slots for now

    const next = [...pages];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);

    // Optimistically update UI
    setPages(next);

    // Persist to backend
    try {
      const pageIds = next.map(p => p.id);
      await axiosInstance.patch(`/artist/sketchbooks/${id}/pages/reorder`, { page_ids: pageIds });
    } catch {
      toast.error("Failed to save reordered pages");
      // Revert if highly critical, but simple toast is fine for overview
    }
  };

  const handleUploadPages = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const newPages = await Promise.all(
        Array.from(files).map(async (file, i) => {
          const data = new FormData();
          data.append("image", file);
          data.append("order_index", pages.length + i);
          const res = await axiosInstance.post(
            `/artist/sketchbooks/${id}/pages`, data,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          return res.data.page;
        })
      );
      setPages((prev) => [...prev, ...newPages]);
      toast.success(`${newPages.length} page${newPages.length > 1 ? "s" : ""} uploaded`);
    } catch {
      toast.error("Failed to upload pages");
    } finally {
      setUploading(false);
    }
  };

  const handleSlotUpload = async (file, index) => {
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append("image", file);
      data.append("order_index", index);
      const res = await axiosInstance.post(
        `/artist/sketchbooks/${id}/pages`, data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setPages((prev) => { const u = [...prev]; u[index] = res.data.page; return u; });
      toast.success("Page uploaded");
    } catch {
      toast.error("Failed to upload page");
    } finally {
      setUploading(false);
    }
  };

  const handleSetCover = async (page) => {
    const imgUrl = fmt(page.thumbnail || page.display || page.image_url_original);
    try {
      await axiosInstance.put(`/artist/sketchbooks/${id}`, { cover_image_url_override: imgUrl });
      setSketchbook((s) => ({ ...s, cover: { ...s.cover, image: imgUrl } }));
      setPages((prev) => prev.map((p) => ({ ...p, is_starred: p.id === page.id })));
      toast.success("Cover updated");
    } catch {
      toast.error("Failed to set cover");
    }
  };

  const handleDeletePage = async (page) => {
    // Optimistic removal for snappy UX
    setPages((prev) => prev.filter((p) => p.id !== page.id));
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${id}/pages/${page.id}`);
      toast.success("Page deleted");
    } catch {
      // Revert if backend call fails
      toast.error("Failed to delete page");
      setPages((prev) => {
        // Re-insert at original order_index
        const next = [...prev, page].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
        return next;
      });
    }
  };

  // Image editor callback for already-uploaded pages
  const handleEditorConfirm = async (result) => {
    if (!editingPage) return;
    setEditingPage(null);

    if (result.type === "single") {
      const { page: edited } = result;
      // Re-upload the edited image
      setUploading(true);
      try {
        const pageId = editingPage.id;
        const fd = new FormData();
        fd.append("image", edited.file);
        fd.append("order_index", editingPage.order_index ?? 0);
        // Upload as new page, then delete old? Or use update endpoint if exists
        const res = await axiosInstance.post(
          `/artist/sketchbooks/${id}/pages`, fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setPages((prev) => prev.map((p) => p.id === pageId ? res.data.page : p));
        toast.success("Page updated");
      } catch {
        toast.error("Failed to save edit");
      } finally {
        setUploading(false);
      }
    } else if (result.type === "split") {
      // Upload both halves as new pages
      setUploading(true);
      try {
        const idx = editingPage.order_index ?? pages.findIndex((p) => p.id === editingPage.id);
        const newPages = await Promise.all(
          result.pages.map(async (p, i) => {
            const fd = new FormData();
            fd.append("image", p.file);
            fd.append("order_index", idx + i);
            const res = await axiosInstance.post(
              `/artist/sketchbooks/${id}/pages`, fd,
              { headers: { "Content-Type": "multipart/form-data" } }
            );
            return res.data.page;
          })
        );
        // Remove old page and insert two new ones
        setPages((prev) => {
          const filtered = prev.filter((p) => p.id !== editingPage.id);
          filtered.splice(idx, 0, ...newPages);
          return filtered;
        });
        toast.success("Page split into 2 pages");
      } catch {
        toast.error("Failed to save split");
      } finally {
        setUploading(false);
      }
    }
  };

  // Editor page needs a preview property too
  const editorPage = editingPage
    ? { ...editingPage, preview: fmt(editingPage.thumbnail || editingPage.display || editingPage.image_url_original) }
    : null;

  const isEmpty = pages.length === 0;
  const slots   = Array.from({ length: Math.max(8, pages.length + 4) }, (_, i) => pages[i] || null);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: brand }} />
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-5xl mx-auto w-full">

      {/* ── Back navigation ────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/artist/sketchbooks")}
          className="flex items-center gap-2 text-[#8895A6] hover:text-[#0F172A] transition-colors text-[13px] font-semibold group"
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200 bg-white shadow-sm transition-all group-hover:border-gray-300 group-hover:shadow-md"
          >
            <ArrowLeft size={14} />
          </div>
          <span className="hidden sm:inline">My Sketchbooks</span>
        </button>

        {/* Settings / Edit sketchbook shortcut */}
        {sketchbook && (
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-[12px] font-semibold text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
            title="Edit sketchbook details"
          >
            <Settings size={13} />
            <span className="hidden sm:inline">Settings</span>
          </button>
        )}
      </div>

      {/* ── Empty state ────────────────────────────────────────────────────── */}
      {isEmpty && (
        <div className="flex flex-col items-center justify-center py-10 md:py-16 mb-8 md:mb-12">
          <div className="relative mb-6 md:mb-8">
            <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-gray-200 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg w-[180px] h-[130px] md:w-[220px] md:h-[160px] flex items-center justify-center border border-gray-100">
              {sketchbook?.cover?.image ? (
                <img src={fmt(sketchbook.cover.image)} alt="cover" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <div className="w-[110px] h-[80px] rounded-xl flex items-center justify-center" style={{ backgroundColor: `${brand}15` }}>
                  <ImagePlus size={28} style={{ color: brand }} strokeWidth={1.5} />
                </div>
              )}
            </div>
          </div>

          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] mb-2 tracking-tight text-center">
            Your sketchbook is empty.
          </h2>
          <p className="text-[#8895A6] text-[13px] md:text-[14px] text-center max-w-xs md:max-w-sm leading-relaxed mb-6 px-4">
            Bring your physical sketches into the digital realm — start by uploading your first pages.
          </p>

          <button
            onClick={() => uploadRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-[14px] transition-all disabled:opacity-60 shadow-lg"
            style={{ backgroundColor: brand, boxShadow: `0 4px 20px ${brand}40` }}
          >
            <Upload size={15} />
            {uploading ? "Uploading…" : "Upload Pages"}
          </button>
          <input ref={uploadRef} type="file" accept="image/*" multiple className="hidden"
            onChange={(e) => handleUploadPages(e.target.files)} />
        </div>
      )}

      {/* ── Top bar when pages exist ────────────────────────────────────────── */}
      {!isEmpty && (
        <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
          <div className="min-w-0">
            <h2 className="text-[18px] md:text-[22px] font-bold text-[#0F172A] tracking-tight truncate">
              {sketchbook?.title}
            </h2>
            <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5">
              {pages.length} page{pages.length !== 1 ? "s" : ""} · {sketchbook?.paper_format || "A4"}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Flipbook preview */}
            <button
              onClick={() => navigate(`/profile/${user?.username}/sketchbook/${id}/read`)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold border-2 border-gray-200 text-[#0F172A] hover:border-gray-300 transition-all"
            >
              <BookOpen size={14} />
              Read in 3D
            </button>
            {/* Share */}
            <ShareMenu sketchbook={sketchbook} username={user?.username} brand={brand} />
            {/* Add pages */}
            <button
              onClick={() => uploadRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-[13px] transition-all shadow-md flex-shrink-0"
              style={{ backgroundColor: brand }}
            >
              <Upload size={14} />
              {uploading ? "Uploading…" : "Add Pages"}
            </button>
            <input ref={uploadRef} type="file" accept="image/*" multiple className="hidden"
              onChange={(e) => handleUploadPages(e.target.files)} />
          </div>
        </div>
      )}

      {/* ── Cover preview strip ─────────────────────────────────────────────── */}
      {!isEmpty && sketchbook?.cover?.image && (
        <div className="flex items-center gap-4 mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
          <img
            src={fmt(sketchbook.cover.image)}
            alt="cover"
            className="w-14 h-18 object-cover rounded-lg border-2 border-amber-200 flex-shrink-0"
            style={{ height: 72 }}
          />
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <Star size={12} fill="#F59E0B" className="text-amber-400" />
              <p className="text-[12px] font-bold text-amber-700">Current Cover</p>
            </div>
            <p className="text-[11px] text-amber-600">
              Hover over any page tile below and click the star to change it.
            </p>
          </div>
        </div>
      )}

      {/* ── Structure Overview ──────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h3 className="text-[14px] md:text-[16px] font-bold text-[#0F172A]">
            Structure Overview
          </h3>
          <p className="text-[11px] text-[#8895A6]">
            Hover a page to edit, set cover, or delete
          </p>
        </div>

        {/* Grid — 4 cols on mobile, 5 on md+ */}
        <div className="grid grid-cols-4 md:grid-cols-5 gap-2.5 md:gap-5">
          {slots.map((page, i) => (
            <PageSlot
              key={i}
              index={i}
              page={page}
              brand={brand}
              onUpload={handleSlotUpload}
              onEdit={page ? setEditingPage : undefined}
              onSetCover={page ? handleSetCover : undefined}
              onDelete={page ? handleDeletePage : undefined}
              dragStart={handleDragStart}
              dragEnter={handleDragEnter}
              dragEnd={handleDragEnd}
            />
          ))}
        </div>
      </div>

      {/* ── Image Editor (for already-uploaded pages) ────────────────────────── */}
      {editingPage && editorPage && (
        <ImageEditorModal
          page={editorPage}
          brand={brand}
          onConfirm={handleEditorConfirm}
          onClose={() => setEditingPage(null)}
        />
      )}

      {/* ── Sketchbook Settings Modal ─────────────────────────────────────────── */}
      {settingsOpen && sketchbook && (
        <EditSketchbookModal
          sketchbook={sketchbook}
          brand={brand}
          onClose={() => setSettingsOpen(false)}
          onSuccess={(updated) => {
            setSketchbook((s) => ({ ...s, ...updated }));
            setSettingsOpen(false);
          }}
        />
      )}
    </main>
  );
};

export default SketchbookOverview;