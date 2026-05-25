import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Upload, X, ImagePlus, BookOpen, Share2, Copy, Check, Edit3, Star, GripVertical, Trash2, ArrowLeft, Settings, Loader2, UploadCloud, ShoppingBag } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, fetchUser } from "../../features/authSlice";
import * as pdfjsLib from "pdfjs-dist";
import ImageEditorModal from "../../components/ArtistStudio/CreateSketchbookWizard/ImageEditorModal";
import EditSketchbookModal from "../../components/ArtistStudio/EditSketchbookModal";
import { getImageUrl } from "../../utils/imageUrl";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const SCALE = 1.8;
const canvasToBlob = (canvas) =>
  new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.92));

// ── Share Button (copied-URL style) ──────────────────────────────────────────
const ShareMenu = ({ sketchbook, username, brand }) => {
  const [open, setOpen] = useState(false);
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
const PageSlot = ({ index, page, brand, onUpload, onEdit, onSetCover, onDelete, onPreview, dragStart, dragEnter, dragEnd }) => {
  const fileRef = useRef(null);

  if (page) {
    const imgSrc = getImageUrl(page.thumbnail || page.display || page.image_url_original);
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
          {(page.ai_status === "processing" || page.ai_status === "pending") && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Hover actions */}
          <div 
            className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-end justify-center pb-2 gap-1.5 opacity-0 group-hover:opacity-100 cursor-pointer"
            onClick={() => onPreview?.(page)}
          >
            {/* View - hidden but the whole overlay acts as view trigger, though we can add an explicit button too if wanted */}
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
          accept="image/*,application/pdf"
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
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector((state) => state.auth?.user);
  const dispatch = useDispatch();
  const brand = user?.brand_color || "#6366F1";
  const uploadRef = useRef(null);

  const [sketchbook, setSketchbook] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState({ done: 0, total: 0 });
  const [editing, setEditing]       = useState(null);
  const [previewingPage, setPreviewingPage] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiRejections, setAiRejections] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, active: false });

  // Marketplace Listing State
  const [listPanelOpen, setListPanelOpen] = useState(false);
  const [listPricePersonal, setListPricePersonal] = useState("");
  const [listPriceCommercial, setListPriceCommercial] = useState("");
  const [listDesc, setListDesc] = useState("");
  const [isListing, setIsListing] = useState(false);

  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get(`/artist/sketchbooks/${id}`);
        const s = res.data.sketchbook;
        setSketchbook(s);
        setPages(res.data.pages || []);
        
        if (s.is_for_sale) {
          setListPanelOpen(true);
          setListPricePersonal(s.price_personal || "");
          setListPriceCommercial(s.price_commercial || "");
          setListDesc(s.marketplace_description || "");
        } else if (searchParams.get("list") === "1") {
          setListPanelOpen(true);
        }
      } catch {
        toast.error("Failed to load sketchbook");
        navigate("/artist/sketchbooks");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, searchParams]);

  const pendingAiCount = pages.filter(
    (p) => p.ai_status === "pending" || p.ai_status === "processing"
  ).length;

  useEffect(() => {
    if (pendingAiCount === 0 || !id) return;

    const timer = setInterval(async () => {
      try {
        const res = await axiosInstance.get(`/artist/sketchbooks/${id}`);
        setSketchbook(res.data.sketchbook);
        setPages(res.data.pages || []);
      } catch {
        // Ignore transient poll errors
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [pendingAiCount, id]);

  const handleSaveListing = async () => {
    const wasListed = sketchbook?.is_for_sale;
    try {
      setIsListing(true);
      const res = await axiosInstance.post(`/artist/sketchbooks/${id}/list`, {
        price_personal: listPricePersonal,
        price_commercial: listPriceCommercial,
        marketplace_description: listDesc
      });
      setSketchbook(res.data.sketchbook);
      if (!wasListed) {
        dispatch(updateUser({
          marketplace_listings_count: (user?.marketplace_listings_count ?? 0) + 1,
        }));
      }
      toast.success("Listing saved");
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.upgrade) {
        toast.error("Free listing limit reached. Upgrade to Pro.", { duration: 4000 });
      } else {
        toast.error(err.response?.data?.message || "Failed to save listing");
      }
    } finally {
      setIsListing(false);
    }
  };

  const handleUnlist = async () => {
    try {
      setIsListing(true);
      await axiosInstance.delete(`/artist/sketchbooks/${id}/list`);
      setSketchbook(s => ({ ...s, is_for_sale: false }));
      dispatch(updateUser({
        marketplace_listings_count: Math.max(0, (user?.marketplace_listings_count ?? 1) - 1),
      }));
      setListPanelOpen(false);
      toast.success("Listing removed");
    } catch {
      toast.error("Failed to remove listing");
    } finally {
      setIsListing(false);
    }
  };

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
    
    const fileList = Array.from(files);
    let extractedBlobs = [];
    
    const pdfs = fileList.filter(f => f.type === "application/pdf");
    const imgs = fileList.filter(f => f.type !== "application/pdf");
    
    if (pdfs.length > 0) {
      setIsExtracting(true);
      for (const pdfFile of pdfs) {
        try {
          const arrayBuffer = await pdfFile.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pageCount = pdf.numPages;
          setExtractProgress({ done: 0, total: pageCount });

          for (let i = 1; i <= pageCount; i++) {
            const page      = await pdf.getPage(i);
            const viewport  = page.getViewport({ scale: SCALE });
            const canvas    = document.createElement("canvas");
            const ctx       = canvas.getContext("2d");
            canvas.width    = viewport.width;
            canvas.height   = viewport.height;
            await page.render({ canvasContext: ctx, viewport }).promise;
            
            const blob = await canvasToBlob(canvas);
            const fileObj = new File([blob], `${pdfFile.name.replace('.pdf','')}-page-${i}.png`, { type: "image/png" });
            extractedBlobs.push(fileObj);
            
            setExtractProgress({ done: i, total: pageCount });
            await new Promise(resolve => setTimeout(resolve, 0));
          }
        } catch (err) {
          console.error("PDF extract err", err);
          toast.error(`Failed to read PDF ${pdfFile.name}`);
        }
      }
      setIsExtracting(false);
    }
    
    const allUploads = [...imgs, ...extractedBlobs];
    if (allUploads.length === 0) return;

    setUploading(true);
    setUploadProgress({ current: 0, total: allUploads.length, active: true });
    const rejected = [];
    const newPages = [];

    for (let i = 0; i < allUploads.length; i++) {
      const file = allUploads[i];
      try {
        const data = new FormData();
        data.append("image", file);
        data.append("order_index", pages.length + newPages.length);
        const res = await axiosInstance.post(
          `/artist/sketchbooks/${id}/pages`, data,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        newPages.push(res.data.page);
      } catch (err) {
        const status  = err?.response?.status;
        const errData = err?.response?.data;
        if (status === 422 && errData?.reason) {
          rejected.push({ name: file.name ?? `File ${i + 1}`, index: i + 1, reason: errData.reason });
        } else if (status === 413) {
          rejected.push({ name: file.name ?? `File ${i + 1}`, index: i + 1, reason: errData?.message ?? "Storage limit reached." });
        } else {
          toast.error(`Failed to upload ${file.name}`);
        }
      }
      setUploadProgress({ current: i + 1, total: allUploads.length, active: true });
    }

    setPages((prev) => [...prev, ...newPages]);
    setUploadProgress({ current: 0, total: 0, active: false });
    setUploading(false);

    if (rejected.length > 0) {
      setAiRejections(rejected);
    } else if (newPages.length > 0) {
      toast.success(`${newPages.length} page${newPages.length > 1 ? "s" : ""} uploaded`);
    }
    if (newPages.length > 0) {
      dispatch(fetchUser());
    }
  };

  const handleSlotUpload = async (file, index) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress({ current: 0, total: 1, active: true });
    try {
      const data = new FormData();
      data.append("image", file);
      data.append("order_index", index);
      const res = await axiosInstance.post(
        `/artist/sketchbooks/${id}/pages`, data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setPages((prev) => { const u = [...prev]; u[index] = res.data.page; return u; });
      setUploadProgress({ current: 1, total: 1, active: true });
      dispatch(fetchUser());
      toast.success("Page uploaded");
    } catch (err) {
      const status  = err?.response?.status;
      const errData = err?.response?.data;
      if (status === 422 && errData?.reason) {
        setAiRejections([{ name: file.name ?? `Page ${index + 1}`, index: index + 1, reason: errData.reason }]);
      } else if (status === 413) {
        toast.error(errData?.message ?? "Storage limit reached.");
      } else {
        toast.error("Failed to upload page");
      }
    } finally {
      setUploadProgress({ current: 0, total: 0, active: false });
      setUploading(false);
    }
  };

  const handleSetCover = async (page) => {
    const imgUrl = getImageUrl(page.thumbnail || page.display || page.image_url_original);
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
      dispatch(fetchUser());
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
    if (!editing) return;
    setEditing(null);

    if (result.type === "single") {
      const { page: edited } = result;
      setUploading(true);
      try {
        const pageId = editing.id;
        const fd = new FormData();
        fd.append("image", edited.file);
        // POST to /replace — updates the existing record in-place
        const res = await axiosInstance.post(
          `/artist/sketchbooks/${id}/pages/${pageId}/replace`, fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setPages((prev) => prev.map((p) => p.id === pageId ? res.data.page : p));
        dispatch(fetchUser());
        toast.success("Page updated");
      } catch {
        toast.error("Failed to save edit");
      } finally {
        setEditing(null);
        setUploading(false);
      }
    } else if (result.type === "split") {
      // Upload both halves as new pages
      setUploading(true);
      try {
        const idx = editing.order_index ?? pages.findIndex((p) => p.id === editing.id);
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
        // Delete the original unsplit page from the server
        await axiosInstance.delete(`/artist/sketchbooks/${id}/pages/${editing.id}`);

        // Remove old page and insert two new ones
        setPages((prev) => {
          const filtered = prev.filter((p) => p.id !== editing.id);
          filtered.splice(idx, 0, ...newPages);
          return filtered;
        });
        toast.success("Page split into 2 pages");
      } catch {
        toast.error("Failed to save split");
      } finally {
        setEditingPage(null);
        setUploading(false);
      }
    }
  };

  // Editor page needs a preview property too
  const editorPage = editing
    ? { ...editing, preview: getImageUrl(editing.thumbnail || editing.display || editing.image_url_original) }
    : null;

  const isEmpty = pages.length === 0;
  const slots = Array.from({ length: Math.max(8, pages.length + 4) }, (_, i) => pages[i] || null);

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
        <div className="flex flex-col items-center justify-center py-10 md:py-16 mb-8 md:mb-8 animate-fadeIn">
          <div className="relative mb-8 group cursor-pointer hover:-translate-y-1 transition-transform duration-300" onClick={() => uploadRef.current?.click()}>
            {/* Soft backdrop glow */}
            <div className="absolute inset-0 bg-white/40 blur-2xl rounded-full scale-150 pointer-events-none" style={{ backgroundColor: `${brand}15` }} />
            
            <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-[16px] shadow-sm transition-transform duration-300 group-hover:translate-x-3 group-hover:translate-y-3" />
            
            <div className="relative bg-white rounded-[16px] shadow-lg w-[140px] h-[100px] md:w-[180px] md:h-[130px] flex items-center justify-center border border-gray-100 overflow-hidden z-10 transition-all duration-300 group-hover:shadow-xl">
              <div className="absolute inset-0 border-2 border-dashed border-gray-200 rounded-[16px] pointer-events-none m-2.5 opacity-60" />
              {sketchbook?.cover?.image ? (
                <img src={getImageUrl(sketchbook.cover.image)} alt="cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-[80px] h-[60px] rounded-xl flex flex-col items-center justify-center gap-1.5" style={{ backgroundColor: `${brand}08` }}>
                  <ImagePlus size={24} style={{ color: brand }} strokeWidth={1.5} className="opacity-80" />
                  <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: brand }}>No Pages</span>
                </div>
              )}
            </div>
          </div>

          <h2 className="text-[24px] md:text-[30px] font-bold text-[#0F172A] mb-3 tracking-tight text-center">
            This sketchbook is empty
          </h2>
          <p className="text-[#8895A6] text-[14px] md:text-[15px] text-center max-w-sm leading-relaxed mb-8 px-4">
            It looks like all pages have been removed. Upload images or a PDF document to begin filling it up again.
          </p>

          <button
            onClick={() => uploadRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-bold text-[15px] transition-all disabled:opacity-60 shadow-lg group hover:shadow-xl hover:scale-[1.02]"
            style={{ backgroundColor: brand, boxShadow: `0 8px 24px ${brand}40` }}
          >
            <Upload size={16} className="transition-transform group-hover:-translate-y-0.5" />
            {uploading ? "Uploading…" : "Upload Pages"}
          </button>
          <input ref={uploadRef} type="file" accept="image/*,application/pdf" multiple className="hidden"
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
            <input ref={uploadRef} type="file" accept="image/*,application/pdf" multiple className="hidden"
              onChange={(e) => handleUploadPages(e.target.files)} />
          </div>
        </div>
      )}

      {/* ── Cover preview strip ─────────────────────────────────────────────── */}
      {!isEmpty && sketchbook?.cover?.image && (
        <div className="flex items-center gap-4 mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
          <img
            src={getImageUrl(sketchbook.cover.image)}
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

      {/* ── Marketplace Listing Panel ──────────────────────────────────────── */}
      {!isEmpty && (
        <div className="mb-6 border border-gray-200 rounded-2xl bg-white overflow-hidden shadow-sm transition-all">
          {/* Header toggler */}
          <button
            onClick={() => setListPanelOpen(!listPanelOpen)}
            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                <ShoppingBag size={18} className="text-green-600" />
              </div>
              <div className="text-left">
                <h3 className="text-[15px] font-bold text-[#0F172A] leading-tight">
                  {sketchbook?.is_for_sale ? "Listed on Marketplace" : "Sell this sketchbook"}
                </h3>
                <p className="text-[12px] text-[#8895A6]">
                  {sketchbook?.is_for_sale 
                    ? `MAD ${sketchbook.price_personal} (Personal)${sketchbook.price_commercial ? ` · MAD ${sketchbook.price_commercial} (Commercial)` : ""}`
                    : "Fans read free online — set prices for PDF/ZIP download + license."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {sketchbook?.is_for_sale && (
                <span className="px-2 py-1 bg-green-100 text-green-700 text-[11px] font-bold rounded uppercase tracking-wide">
                  Active
                </span>
              )}
              <svg
                width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                className={`text-gray-400 transition-transform ${listPanelOpen ? "rotate-180" : ""}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          {/* Expanded Content */}
          {listPanelOpen && (
            <div className="p-4 md:p-6 border-t border-gray-100 bg-[#f8fafc]">
              {user?.account_plan !== "premium" && !sketchbook?.is_for_sale && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3">
                  <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                    <Star size={14} fill="currentColor" />
                  </div>
                  <div>
                    <h4 className="text-[13px] font-bold text-blue-900 mb-1">Free Seller Limit ({user?.marketplace_listings_count || 0}/2)</h4>
                    <p className="text-[12px] text-blue-700 leading-relaxed">
                      Free accounts can list up to 2 sketchbooks for a 20% platform fee. 
                      Upgrade to Pro for unlimited listings, a 15% fee, and boosted marketplace ranking.
                    </p>
                    <button 
                      onClick={() => navigate("/artist/pro")}
                      className="mt-3 text-[12px] font-bold text-blue-700 hover:text-blue-900 underline"
                    >
                      Upgrade to Pro
                    </button>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                      Personal License Price (MAD)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[11px]">MAD</span>
                      <input
                        type="number" step="0.01" min="0.99"
                        value={listPricePersonal}
                        onChange={(e) => setListPricePersonal(e.target.value)}
                        className="w-full pl-11 pr-3 py-2 border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:border-[#0F172A]"
                        placeholder="49.99"
                      />
                    </div>
                    <p className="text-[11px] text-[#8895A6] mt-1.5">
                      For personal reference, study, and non-commercial fan art.
                    </p>
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                      Commercial License Price (MAD)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[11px]">MAD</span>
                      <input
                        type="number" step="0.01" min="0.99"
                        value={listPriceCommercial}
                        onChange={(e) => setListPriceCommercial(e.target.value)}
                        className="w-full pl-11 pr-3 py-2 border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:border-[#0F172A]"
                        placeholder="199.99"
                      />
                    </div>
                    <p className="text-[11px] text-[#8895A6] mt-1.5">
                      For reference in paid client work, products, or advertising. Must be ≥ Personal Price.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                    Marketplace Description
                  </label>
                  <textarea
                    value={listDesc}
                    onChange={(e) => setListDesc(e.target.value)}
                    rows={5}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#0F172A] resize-none"
                    placeholder="Describe what's inside. Give buyers a reason to add this to their library!"
                  />
                  
                  <div className="flex items-center gap-3 mt-5">
                    <button
                      onClick={handleSaveListing}
                      disabled={isListing || !listPricePersonal}
                      className="flex-1 py-2.5 bg-[#0F172A] text-white text-[13px] font-bold rounded-lg hover:bg-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isListing && <Loader2 size={14} className="animate-spin" />}
                      Save Listing
                    </button>
                    {sketchbook?.is_for_sale && (
                      <button
                        onClick={handleUnlist}
                        disabled={isListing}
                        className="px-4 py-2.5 border border-gray-200 text-red-600 text-[13px] font-bold rounded-lg hover:bg-red-50 hover:border-red-100 transition-colors disabled:opacity-50"
                      >
                        Unlist
                      </button>
                    )}
                  </div>
                  {sketchbook?.is_for_sale && user?.username && (
                    <button
                      type="button"
                      onClick={() => window.open(`/marketplace/${user.username}/${sketchbook.id}`, "_blank")}
                      className="w-full mt-3 py-2.5 text-[13px] font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      View on Marketplace →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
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
              onEdit={page ? setEditing : undefined}
              onSetCover={page ? handleSetCover : undefined}
              onDelete={page ? handleDeletePage : undefined}
              onPreview={page ? setPreviewingPage : undefined}
              dragStart={handleDragStart}
              dragEnter={handleDragEnter}
              dragEnd={handleDragEnd}
            />
          ))}
        </div>
      </div>

      {/* ── Image Editor (for already-uploaded pages) ────────────────────────── */}
      {editing && editorPage && (
        <ImageEditorModal
          page={editorPage}
          brand={brand}
          onConfirm={handleEditorConfirm}
          onClose={() => setEditing(null)}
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

      {/* ── Frosted Glass PDF Extraction Overlay ────────────────────────────── */}
      {isExtracting && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 bg-white/60 backdrop-blur-md">
          <div className="bg-white rounded-[24px] shadow-2xl border border-gray-100 p-10 flex flex-col items-center max-w-sm w-full relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1" style={{ background: brand }} />
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: `${brand}15` }}>
              <Loader2 size={32} style={{ color: brand }} className="animate-spin" />
            </div>
            <h2 className="text-[22px] font-bold text-gray-900 mb-2 tracking-tight">Extracting PDF</h2>
            <p className="text-gray-500 text-[14px] text-center mb-8 px-4 leading-relaxed">
              We are carefully unpacking the pages of your document...
            </p>
            <div className="w-full bg-slate-100 rounded-full h-3 mb-3 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full transition-all duration-300 ease-out"
                style={{ width: `${(extractProgress.done / (extractProgress.total || 1)) * 100}%`, backgroundColor: brand }}
              />
            </div>
            <div className="flex justify-between w-full text-[13px] font-semibold text-gray-400">
              <span>{Math.round((extractProgress.done / (extractProgress.total || 1)) * 100)}%</span>
              <span>{extractProgress.done} of {extractProgress.total}</span>
            </div>
          </div>
        </div>
      )}
      {/* Lightbox Preview */}
      {previewingPage && (
        <div 
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 animate-fadeIn" 
          style={{ background: "rgba(5,5,10,0.95)" }}
          onClick={() => setPreviewingPage(null)}
        >
          <div className="relative max-w-full max-h-full flex items-center justify-center">
            <img 
              src={getImageUrl(previewingPage.display || previewingPage.image_url_original || previewingPage.thumbnail)} 
              alt="Page Preview" 
              className="max-w-full max-h-[90vh] object-contain rounded-sm shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              onClick={() => setPreviewingPage(null)}
              className="absolute -top-10 right-0 md:-right-10 w-10 h-10 flex items-center justify-center text-white/50 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            <p className="absolute -bottom-8 w-full text-center text-white/60 text-[13px] font-medium tracking-wide">
              Page {previewingPage.order_index + 1}
            </p>
          </div>
        </div>
      )}

      {/* ── AI Upload Processing Overlay ──────────────────────────────────────── */}
      {uploadProgress.active && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center animate-fadeIn p-6">
          <div className="bg-white rounded-[24px] shadow-2xl p-8 max-w-sm w-full flex flex-col items-center text-center">
            <div className="relative w-16 h-16 mb-5">
              <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
              <div
                className="absolute inset-0 border-4 rounded-full border-t-transparent animate-spin"
                style={{ borderColor: brand, borderTopColor: "transparent" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <UploadCloud size={20} style={{ color: brand }} />
              </div>
            </div>
            <h3 className="text-[18px] font-bold text-[#0F172A] mb-1">Uploading Pages</h3>
            <p className="text-[13px] text-[#8895A6] mb-1">
              Uploading and analysing with AI...
            </p>
            <p className="text-[11px] text-[#CBD5E1] mb-6">
              Non-artwork images will be automatically rejected.
            </p>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200 ease-out"
                style={{
                  width: `${(uploadProgress.current / Math.max(1, uploadProgress.total)) * 100}%`,
                  backgroundColor: brand,
                }}
              />
            </div>
            <p className="text-[12px] font-semibold text-[#0F172A]">
              {uploadProgress.current} <span className="text-[#8895A6] font-normal">/ {uploadProgress.total}</span>
            </p>
          </div>
        </div>
      )}

      {/* ── AI Rejection Modal ─────────────────────────────────────────────────── */}
      {aiRejections.length > 0 && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-white rounded-2xl overflow-hidden max-w-lg w-full shadow-2xl flex flex-col max-h-[85vh]">
            <div className="p-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 flex-shrink-0">
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">AI Verification Flag</h3>
                  <p className="text-[13px] text-[#64748B]">
                    {aiRejections.length === 1
                      ? "1 file was rejected — it didn't appear to be artwork."
                      : `${aiRejections.length} files were rejected by the AI.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 overflow-y-auto bg-gray-50 flex-1">
              <p className="text-[12px] font-semibold text-[#0F172A] mb-3 uppercase tracking-wider">Rejected Files</p>
              <div className="flex flex-col gap-2.5">
                {aiRejections.map((r, i) => (
                  <div key={i} className="bg-white rounded-xl p-3 border border-gray-200 flex flex-col gap-1 shadow-sm">
                    <div className="flex justify-between items-start gap-3">
                      <p className="text-[13px] font-bold text-[#0F172A] truncate flex-1">{r.name}</p>
                      <span className="text-[11px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-md">File {r.index}</span>
                    </div>
                    <p className="text-[12px] text-[#64748B] leading-relaxed relative pl-3">
                      <span className="absolute left-0 top-0.5 text-gray-300">•</span>
                      {r.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-white border-t border-gray-100 flex items-center gap-3">
              <button
                onClick={() => setAiRejections([])}
                className="flex-1 py-3 px-4 rounded-xl text-white font-bold text-[13px] transition-colors text-center"
                style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default SketchbookOverview;