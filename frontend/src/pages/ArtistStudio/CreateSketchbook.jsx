import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Loader2, UploadCloud } from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import Step1BasicInfo from "../../components/ArtistStudio/CreateSketchbookWizard/Step1BasicInfo";
import Step2Upload    from "../../components/ArtistStudio/CreateSketchbookWizard/Step2Upload";
import Step3Organize  from "../../components/ArtistStudio/CreateSketchbookWizard/Step3Organize";
import Step4Publish   from "../../components/ArtistStudio/CreateSketchbookWizard/Step4Publish";
import axiosInstance  from "../../api/axios";

const STEPS = [
  { num: 1, label: "Info"     },
  { num: 2, label: "Upload"   },
  { num: 3, label: "Edit"     },
  { num: 4, label: "Settings" },
];

const CreateSketchbook = () => {
  const navigate  = useNavigate();
  const user      = useSelector((s) => s.auth?.user);
  const brand     = user?.brand_color || "#6366F1";

  const [currentStep, setCurrentStep]   = useState(1);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [forceErrors, setForceErrors]   = useState(false);
  const [publishedId, setPublishedId]   = useState(null);
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  const [sketchbookData, setSketchbookData] = useState({
    title:           "",
    paper_format:    "A4",
    visibility:      "public",
    files:           [],
    pages:           [],
    description:     "",
    category:        null,
    technique_tags:  [],
    allow_comments:  true,
    is_for_sale:     false,
    price:           "",
    customCoverFile: null,
  });

  // ── Validation ───────────────────────────────────────────────────────────────
  const canAdvance = () => {
    if (currentStep === 1) return sketchbookData.title.trim().length >= 3;
    if (currentStep === 2) return sketchbookData.files.length > 0;
    if (currentStep === 3) return sketchbookData.pages.length > 0;
    return true;
  };

  const handleNext = () => {
    if (!canAdvance()) {
      setForceErrors(true);
      if (currentStep === 1) {
        setTimeout(() => document.getElementById("sketchbook-title-input")?.focus(), 50);
      }
      return;
    }
    setForceErrors(false);
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // ── Publish ──────────────────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (sketchbookData.title.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      setCurrentStep(1);
      return;
    }
    if (sketchbookData.description.trim() && sketchbookData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters.");
      return;
    }
    if (sketchbookData.technique_tags.length === 0) {
      setForceErrors(true);
      toast.error("Please select at least one technique tag.");
      return;
    }
    if (sketchbookData.pages.length === 0) {
      toast.error("You cannot publish an empty sketchbook. Add at least one page.");
      setCurrentStep(2);
      return;
    }

    setIsPublishing(true);
    const orderedPages = sketchbookData.pages;
    setUploadProgress({ current: 0, total: orderedPages.length });

    try {
      // ── A: Create sketchbook metadata ──────────────────────────────────────
      const payload = {
        title:          sketchbookData.title,
        description:    sketchbookData.description,
        paper_format:   sketchbookData.paper_format,
        visibility:     sketchbookData.visibility,
        category:       sketchbookData.category,
        technique_tags: sketchbookData.technique_tags,
        is_for_sale:    sketchbookData.is_for_sale,
        price:          sketchbookData.is_for_sale ? sketchbookData.price : null,
        allow_comments: sketchbookData.allow_comments,
      };

      const { data: createData } = await axiosInstance.post("/artist/sketchbooks", payload);
      const sketchbookId = createData.sketchbook.id;

      // ── B: Upload pages sequentially ───────────────────────────────────────
      let coverImageUrl = null;

      for (let i = 0; i < orderedPages.length; i++) {
        const page = orderedPages[i];

        const formData = new FormData();
        formData.append("image", page.file);
        formData.append("order_index", i);
        formData.append("is_starred", page.isCover ? 1 : 0);

        const res = await axiosInstance.post(
          `/artist/sketchbooks/${sketchbookId}/pages`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        // ── COVER FIX ───────────────────────────────────────────────────────────
        // `thumbnail` is null at upload time (filled later by queue job).
        // `display` = image_url_original — always available right after upload.
        if (page.isCover && res.data?.page) {
          const p = res.data.page;
          coverImageUrl = p.display || p.thumbnail || p.image_url_original;
        }

        setUploadProgress({ current: i + 1, total: orderedPages.length });
      }

      // ── C: Patch cover_image_url onto the sketchbook ───────────────────────
      if (coverImageUrl || sketchbookData.customCoverFile) {
        try {
          if (sketchbookData.customCoverFile) {
            const fd = new FormData();
            fd.append("cover_image", sketchbookData.customCoverFile);
            await axiosInstance.post(`/artist/sketchbooks/${sketchbookId}`, fd, {
              params: { _method: "PUT" },
              headers: { "Content-Type": "multipart/form-data" },
            });
          } else if (coverImageUrl) {
            await axiosInstance.put(`/artist/sketchbooks/${sketchbookId}`, {
              cover_image_url_override: coverImageUrl,
            });
          }
        } catch {
          // Cover patch failure is non-fatal
        }
      }

      toast.success("Sketchbook published!");
      setPublishedId(sketchbookId);
    } catch (err) {
      console.error("Publish error:", err);
      toast.error(err?.response?.data?.message ?? "Something went wrong. Please try again.");
    } finally {
      setIsPublishing(false);
    }
  };

  // ── Success screen ───────────────────────────────────────────────────────────
  if (publishedId) {
    return (
      <div className="flex flex-col h-[calc(100vh-73px)] bg-[#FAFAFA] items-center justify-center p-6 animate-fadeIn">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl border border-gray-100 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: `${brand}15` }}>
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke={brand} strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-[26px] font-bold text-[#0F172A] mb-2 tracking-tight">Published!</h2>
          <p className="text-[#8895A6] text-[14px] max-w-sm mb-8 leading-relaxed">
            Your sketchbook is now live. Let's go check it out.
          </p>
          <div className="flex flex-col gap-3 w-full sm:px-8">
            <button
              onClick={() => navigate(`/artist/sketchbooks/${publishedId}`)}
              className="w-full py-4 rounded-xl text-white font-bold text-[15px] transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: brand, boxShadow: `0 8px 24px ${brand}40` }}
            >
              View Sketchbook
            </button>
            <button
              onClick={() => navigate("/artist/sketchbooks")}
              className="w-full py-4 rounded-xl text-[#8895A6] font-bold text-[14px] hover:text-[#0F172A] hover:bg-gray-50 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Wizard ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-[calc(100vh-73px)] bg-[#FAFAFA]" style={{ fontFamily: "Poppins, sans-serif" }}>

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0 sticky top-0 z-10">
        {/* Back */}
        <div className="flex items-center gap-3 w-1/3">
          <button
            onClick={() => navigate("/artist/sketchbooks")}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={20} className="text-[#0F172A]" />
          </button>
          <h2 className="text-[15px] font-bold text-[#0F172A]">Create Sketchbook</h2>
        </div>

        {/* Clean stepper — no icons, just pills */}
        <div className="hidden md:flex items-center justify-center w-1/3">
          <div className="flex items-center gap-0">
            {STEPS.map((step, idx) => {
              const done    = currentStep > step.num;
              const active  = currentStep === step.num;
              return (
                <React.Fragment key={step.num}>
                  <button
                    onClick={() => done && setCurrentStep(step.num)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all text-[12px] font-semibold"
                    style={{
                      backgroundColor: active ? brand : done ? `${brand}15` : "transparent",
                      color: active ? "#fff" : done ? brand : "#94A3B8",
                      cursor: done ? "pointer" : "default",
                    }}
                  >
                    {done ? (
                      <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-[10px] font-bold opacity-60">{step.num}</span>
                    )}
                    {step.label}
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div
                      className="w-6 h-[2px] rounded-full mx-1 transition-all"
                      style={{ backgroundColor: done ? brand : "#E2E8F0" }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Mobile step label */}
        <div className="md:hidden flex items-center justify-center w-1/3">
          <span className="text-[12px] font-semibold text-[#8895A6]">
            Step {currentStep} of 4
          </span>
        </div>

        <div className="flex items-center justify-end w-1/3">
          <span className="text-[12px] text-[#CBD5E1] font-medium">
            {STEPS[currentStep - 1]?.label}
          </span>
        </div>
      </header>

      {/* ── Publishing Overlay ─────────────────────────────────────────────── */}
      {isPublishing && uploadProgress.total > 0 && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center animate-fadeIn p-6">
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
            
            <h3 className="text-[18px] font-bold text-[#0F172A] mb-1">Publishing Sketchbook</h3>
            <p className="text-[13px] text-[#8895A6] mb-6">
              Uploading high-quality pages...
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-gray-100 rounded-full h-2 mb-2 overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-200 ease-out"
                style={{ 
                  width: `${(uploadProgress.current / Math.max(1, uploadProgress.total)) * 100}%`,
                  backgroundColor: brand 
                }}
              />
            </div>
            <p className="text-[12px] font-semibold text-[#0F172A]">
              {uploadProgress.current} <span className="text-[#8895A6] font-normal">/ {uploadProgress.total}</span>
            </p>
          </div>
        </div>
      )}

      {/* ── Step Content ────────────────────────────────────────────────────── */}
      <main ref={mainRef} className="flex-1 overflow-y-auto p-6 flex justify-center">
        <div className="w-full max-w-3xl">

          {currentStep === 1 && (
            <Step1BasicInfo data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}
          {currentStep === 2 && (
            <Step2Upload data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}
          {currentStep === 3 && (
            <Step3Organize data={sketchbookData} setData={setSketchbookData} brand={brand} />
          )}
          {currentStep === 4 && (
            <Step4Publish data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}

          {/* ── Navigation ────────────────────────────────────────────────── */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between pb-10">
            <button
              onClick={handleBack}
              disabled={currentStep === 1 || isPublishing}
              className={`px-6 py-2.5 rounded-xl text-[13px] font-bold transition-colors ${
                currentStep === 1
                  ? "opacity-0 pointer-events-none"
                  : "border-2 border-gray-200 text-[#0F172A] hover:bg-gray-50 cursor-pointer"
              }`}
            >
              Back
            </button>

            {currentStep < 4 ? (
              <button
                onClick={handleNext}
                className="px-8 py-2.5 rounded-xl text-white text-[13px] font-bold transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
              >
                Continue to {STEPS[currentStep]?.label}
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="px-8 py-2.5 rounded-xl text-white text-[13px] font-bold cursor-pointer flex items-center gap-2 disabled:opacity-70 transition-opacity hover:opacity-90"
                style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
              >
                {isPublishing ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Publishing…
                  </>
                ) : (
                  "Publish Sketchbook"
                )}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateSketchbook;
