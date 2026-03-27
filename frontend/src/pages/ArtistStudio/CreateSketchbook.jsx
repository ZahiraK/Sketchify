import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import Step1BasicInfo from "../../components/ArtistStudio/CreateSketchbookWizard/Step1BasicInfo";
import Step2Upload from "../../components/ArtistStudio/CreateSketchbookWizard/Step2Upload";
import Step3Organize from "../../components/ArtistStudio/CreateSketchbookWizard/Step3Organize";
import Step4Publish from "../../components/ArtistStudio/CreateSketchbookWizard/Step4Publish";
import axiosInstance from "../../api/axios";

const CreateSketchbook = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [forceErrors, setForceErrors] = useState(false);
  const [publishedSketchbookId, setPublishedSketchbookId] = useState(null);

  // ── Master State ───────────────────────────────────────────────────────────
  // Keys map directly to DB columns wherever possible.
  const [sketchbookData, setSketchbookData] = useState({
    // Step 1
    title: "",
    paper_format: "A4",          // A4 | A5 | square | landscape
    visibility: "public",        // public | private

    // Step 2
    files: [],                   // Raw File objects from upload

    // Step 3
    pages: [],                   // { id, file, isCover, isSpread, order }

    // Step 4
    description: "",
    category: null,              // personal | professional | completed | null
    technique_tags: [],          // ["Watercolor", "Ink", ...]
    allowComments: true,
    is_for_sale: false,
    price: "",
  });

  const STEPS = [
    { num: 1, title: "Basic Info" },
    { num: 2, title: "Upload" },
    { num: 3, title: "Organize" },
    { num: 4, title: "Publish" },
  ];

  // ── Step validation (prevent advancing with empty required fields) ─────────
  const canAdvance = () => {
    if (currentStep === 1) return sketchbookData.title.trim().length >= 3;
    if (currentStep === 2) return sketchbookData.files.length > 0;
    return true;
  };

  const handleNext = () => {
    if (!canAdvance()) {
      setForceErrors(true);
      if (currentStep === 1) {
        setTimeout(() => document.getElementById('sketchbook-title-input')?.focus(), 50);
      }
      return;
    }
    setForceErrors(false);
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // ── Two-Step Publish Flow ──────────────────────────────────────────────────
  // Step A: Create the sketchbook record → get back sketchbook_id
  // Step B: Upload each page image to /api/artist/sketchbooks/{id}/pages
  const handlePublish = async () => {
    if (sketchbookData.title.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      setCurrentStep(1);
      return;
    }

    if (sketchbookData.description.trim() && sketchbookData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters.");
      setCurrentStep(4);
      return;
    }

    setIsPublishing(true);
    setUploadProgress({ current: 0, total: sketchbookData.pages.length });

    try {
      // ── A: Create sketchbook ───────────────────────────────────────────────
      const payload = {
        title:          sketchbookData.title,
        description:    sketchbookData.description,
        paper_format:   sketchbookData.paper_format,
        visibility:     sketchbookData.visibility,
        category:       sketchbookData.category,
        technique_tags: sketchbookData.technique_tags,
        is_for_sale:    sketchbookData.is_for_sale,
        price:          sketchbookData.is_for_sale ? sketchbookData.price : null,
      };

      const { data: createData } = await axiosInstance.post(
        "/artist/sketchbooks",
        payload
      );
      const sketchbookId = createData.sketchbook.id;

      // ── B: Upload pages sequentially (preserves order, shows progress) ────
      const orderedPages = sketchbookData.pages;
      for (let i = 0; i < orderedPages.length; i++) {
        const page = orderedPages[i];
        if (page.file.type === "application/pdf") continue; // PDF handled server-side later

        const formData = new FormData();
        formData.append("image", page.file);
        formData.append("order_index", i);
        formData.append("is_starred", page.isCover ? 1 : 0);

        await axiosInstance.post(
          `/artist/sketchbooks/${sketchbookId}/pages`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        setUploadProgress({ current: i + 1, total: orderedPages.length });
      }

      toast.success("Sketchbook published! 🎨");
      setPublishedSketchbookId(sketchbookId);
    } catch (err) {
      console.error("Publish error:", err);
      toast.error(
        err?.response?.data?.message ?? "Something went wrong. Please try again."
      );
    } finally {
      setIsPublishing(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (publishedSketchbookId) {
    return (
      <div className="flex flex-col h-[calc(100vh-73px)] bg-[#FAFAFA] font-poppins items-center justify-center p-6 animate-fadeIn">
         <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl border border-gray-100 flex flex-col items-center">
            {/* Success Icon */}
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
               <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
               </svg>
            </div>
            
            <h2 className="text-[28px] font-bold text-[#0F172A] mb-3 tracking-tight">Woohoo! Published.</h2>
            <p className="text-[#8895A6] text-[15px] max-w-sm mb-10 leading-relaxed font-medium">
               Your sketchbook is now live. Let's go check it out exactly as your fans will see it.
            </p>
            
            <div className="flex flex-col gap-3 w-full sm:px-8">
               <button 
                 onClick={() => navigate(`/artist/sketchbooks/${publishedSketchbookId}`)}
                 className="w-full py-4 rounded-xl text-white font-bold text-[15px] shadow-lg transition-transform hover:-translate-y-0.5" 
                 style={{ backgroundColor: brand, boxShadow: `0 8px 24px ${brand}40` }}
               >
                 View Sketchbook
               </button>
               <button 
                 onClick={() => navigate("/artist/sketchbooks")}
                 className="w-full py-4 rounded-xl text-[#8895A6] font-bold text-[14px] hover:text-[#0F172A] hover:bg-gray-50 transition-colors"
               >
                 Go to Dashboard
               </button>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-73px)] bg-[#FAFAFA] font-poppins">

      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0 sticky top-0 z-10">

        {/* Back button + title */}
        <div className="flex items-center gap-4 w-1/3">
          <button
            onClick={() => navigate("/artist/sketchbooks")}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} className="text-[#0F172A]" />
          </button>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            Create Sketchbook
          </h2>
        </div>

        {/* Stepper */}
        <div className="hidden md:flex items-center justify-center w-1/3 gap-3">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                    currentStep >= step.num ? "text-white" : "bg-gray-100 text-[#8895A6]"
                  }`}
                  style={currentStep >= step.num ? { backgroundColor: brand } : {}}
                >
                  {currentStep > step.num ? (
                    <Check size={12} strokeWidth={3} />
                  ) : (
                    step.num
                  )}
                </div>
                <span
                  className={`text-[12px] font-semibold ${
                    currentStep >= step.num ? "text-[#0F172A]" : "text-[#8895A6]"
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-8 h-[2px] rounded-full transition-all ${
                    currentStep > step.num ? "" : "bg-gray-100"
                  }`}
                  style={currentStep > step.num ? { backgroundColor: brand } : {}}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Save Draft */}
        <div className="flex items-center justify-end gap-3 w-1/3">
          <button className="px-4 py-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors cursor-pointer">
            Save Draft
          </button>
        </div>
      </header>

      {/* ── UPLOAD PROGRESS BAR (during publish) ────────────────────────────── */}
      {isPublishing && uploadProgress.total > 0 && (
        <div className="bg-white border-b border-gray-100 px-6 py-2 shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#8895A6] mb-1">
              <span>Uploading pages…</span>
              <span>{uploadProgress.current} / {uploadProgress.total}</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                  backgroundColor: brand,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── STEP CONTENT ────────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto p-6 flex justify-center">
        <div className="w-full max-w-3xl">

          {currentStep === 1 && (
            <Step1BasicInfo data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}
          {currentStep === 2 && (
            <Step2Upload data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}
          {currentStep === 3 && (
            <Step3Organize data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}
          {currentStep === 4 && (
            <Step4Publish data={sketchbookData} setData={setSketchbookData} brand={brand} forceErrors={forceErrors} />
          )}

          {/* ── NAVIGATION BUTTONS ──────────────────────────────────────────── */}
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
                style={{
                  backgroundColor: brand,
                  boxShadow: `0 4px 14px ${brand}40`,
                }}
              >
                Continue to {STEPS[currentStep]?.title}
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="px-8 py-2.5 rounded-xl text-white text-[13px] font-bold transition-opacity hover:opacity-90 cursor-pointer flex items-center gap-2 disabled:opacity-70"
                style={{
                  backgroundColor: brand,
                  boxShadow: `0 4px 14px ${brand}40`,
                }}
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
