import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";
import axiosInstance from "../api/axios";
import { updateUser, fetchUser } from "../features/authSlice";
import { getImageUrl } from "../utils/imageUrl";
import { extractPdfPages } from "../utils/pdfPageExtract";

export function useSketchbookOverview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector((state) => state.auth?.user);
  const dispatch = useDispatch();
  const brand = user?.brand_color || "#6366F1";
  const uploadRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  const [sketchbook, setSketchbook] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState({ done: 0, total: 0 });
  const [editing, setEditing] = useState(null);
  const [previewingPage, setPreviewingPage] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiRejections, setAiRejections] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, active: false });

  const [listPanelOpen, setListPanelOpen] = useState(false);
  const [listPricePersonal, setListPricePersonal] = useState("");
  const [listPriceCommercial, setListPriceCommercial] = useState("");
  const [listDesc, setListDesc] = useState("");
  const [isListing, setIsListing] = useState(false);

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
  }, [id, searchParams, navigate]);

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
        marketplace_description: listDesc,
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
      setSketchbook((s) => ({ ...s, is_for_sale: false }));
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
    if (from >= pages.length || to >= pages.length) return;

    const next = [...pages];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPages(next);

    try {
      await axiosInstance.patch(`/artist/sketchbooks/${id}/pages/reorder`, {
        page_ids: next.map((p) => p.id),
      });
    } catch {
      toast.error("Failed to save reordered pages");
    }
  };

  const uploadPageFile = async (file, orderIndex) => {
    const data = new FormData();
    data.append("image", file);
    data.append("order_index", orderIndex);
    const res = await axiosInstance.post(
      `/artist/sketchbooks/${id}/pages`,
      data,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.page;
  };

  const handleUploadPages = async (files) => {
    if (!files?.length) return;

    const fileList = Array.from(files);
    let extractedBlobs = [];
    const pdfs = fileList.filter((f) => f.type === "application/pdf");
    const imgs = fileList.filter((f) => f.type !== "application/pdf");

    if (pdfs.length > 0) {
      setIsExtracting(true);
      for (const pdfFile of pdfs) {
        try {
          const pagesFromPdf = await extractPdfPages(pdfFile, setExtractProgress);
          extractedBlobs.push(...pagesFromPdf);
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
        const page = await uploadPageFile(file, pages.length + newPages.length);
        newPages.push(page);
      } catch (err) {
        const status = err?.response?.status;
        const errData = err?.response?.data;
        if (status === 422 && errData?.reason) {
          rejected.push({ name: file.name ?? `File ${i + 1}`, index: i + 1, reason: errData.reason });
        } else if (status === 413) {
          rejected.push({
            name: file.name ?? `File ${i + 1}`,
            index: i + 1,
            reason: errData?.message ?? "Storage limit reached.",
          });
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
      const page = await uploadPageFile(file, index);
      setPages((prev) => {
        const u = [...prev];
        u[index] = page;
        return u;
      });
      dispatch(fetchUser());
      toast.success("Page uploaded");
    } catch (err) {
      const status = err?.response?.status;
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
    setPages((prev) => prev.filter((p) => p.id !== page.id));
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${id}/pages/${page.id}`);
      dispatch(fetchUser());
      toast.success("Page deleted");
    } catch {
      toast.error("Failed to delete page");
      setPages((prev) =>
        [...prev, page].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
      );
    }
  };

  const handleEditorConfirm = async (result) => {
    if (!editing) return;
    const editingPage = editing;
    setEditing(null);

    if (result.type === "single") {
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append("image", result.page.file);
        const res = await axiosInstance.post(
          `/artist/sketchbooks/${id}/pages/${editingPage.id}/replace`,
          fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setPages((prev) => prev.map((p) => (p.id === editingPage.id ? res.data.page : p)));
        dispatch(fetchUser());
        toast.success("Page updated");
      } catch {
        toast.error("Failed to save edit");
      } finally {
        setUploading(false);
      }
    } else if (result.type === "split") {
      setUploading(true);
      try {
        const idx = editingPage.order_index ?? pages.findIndex((p) => p.id === editingPage.id);
        const newPages = await Promise.all(
          result.pages.map(async (p, i) => uploadPageFile(p.file, idx + i))
        );
        await axiosInstance.delete(`/artist/sketchbooks/${id}/pages/${editingPage.id}`);
        setPages((prev) => {
          const filtered = prev.filter((p) => p.id !== editingPage.id);
          filtered.splice(idx, 0, ...newPages);
          return filtered;
        });
        dispatch(fetchUser());
        toast.success("Page split into 2 pages");
      } catch {
        toast.error("Failed to save split");
      } finally {
        setUploading(false);
      }
    }
  };

  const handleRead = useCallback(() => {
    navigate(`/profile/${user?.username}/sketchbook/${id}/read`);
  }, [navigate, user?.username, id]);

  const editorPage = editing
    ? { ...editing, preview: getImageUrl(editing.thumbnail || editing.display || editing.image_url_original) }
    : null;

  const isEmpty = pages.length === 0;
  const slots = Array.from({ length: Math.max(8, pages.length + 4) }, (_, i) => pages[i] || null);

  return {
    id,
    navigate,
    user,
    brand,
    uploadRef,
    sketchbook,
    setSketchbook,
    pages,
    loading,
    uploading,
    isExtracting,
    extractProgress,
    editing,
    setEditing,
    previewingPage,
    setPreviewingPage,
    settingsOpen,
    setSettingsOpen,
    aiRejections,
    setAiRejections,
    uploadProgress,
    listPanelOpen,
    setListPanelOpen,
    listPricePersonal,
    setListPricePersonal,
    listPriceCommercial,
    setListPriceCommercial,
    listDesc,
    setListDesc,
    isListing,
    handleSaveListing,
    handleUnlist,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    handleUploadPages,
    handleSlotUpload,
    handleSetCover,
    handleDeletePage,
    handleEditorConfirm,
    handleRead,
    editorPage,
    isEmpty,
    slots,
  };
}
