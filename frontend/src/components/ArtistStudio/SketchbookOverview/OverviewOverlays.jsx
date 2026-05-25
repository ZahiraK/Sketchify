import React from "react";
import { Loader2, UploadCloud, X } from "lucide-react";
import { getImageUrl } from "../../../utils/imageUrl";

export function PdfExtractOverlay({ brand, extractProgress }) {
  return (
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
            style={{
              width: `${(extractProgress.done / (extractProgress.total || 1)) * 100}%`,
              backgroundColor: brand,
            }}
          />
        </div>
        <div className="flex justify-between w-full text-[13px] font-semibold text-gray-400">
          <span>{Math.round((extractProgress.done / (extractProgress.total || 1)) * 100)}%</span>
          <span>{extractProgress.done} of {extractProgress.total}</span>
        </div>
      </div>
    </div>
  );
}

export function UploadProgressOverlay({ brand, uploadProgress }) {
  if (!uploadProgress.active) return null;

  return (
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
        <p className="text-[13px] text-[#8895A6] mb-1">Uploading and analysing with AI...</p>
        <p className="text-[11px] text-[#CBD5E1] mb-6">Non-artwork images will be automatically rejected.</p>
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
          {uploadProgress.current}{" "}
          <span className="text-[#8895A6] font-normal">/ {uploadProgress.total}</span>
        </p>
      </div>
    </div>
  );
}

export function PagePreviewLightbox({ page, onClose }) {
  if (!page) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 animate-fadeIn"
      style={{ background: "rgba(5,5,10,0.95)" }}
      onClick={onClose}
    >
      <div className="relative max-w-full max-h-full flex items-center justify-center">
        <img
          src={getImageUrl(page.display || page.image_url_original || page.thumbnail)}
          alt="Page Preview"
          className="max-w-full max-h-[90vh] object-contain rounded-sm shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 md:-right-10 w-10 h-10 flex items-center justify-center text-white/50 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
        <p className="absolute -bottom-8 w-full text-center text-white/60 text-[13px] font-medium tracking-wide">
          Page {page.order_index + 1}
        </p>
      </div>
    </div>
  );
}

export function AiRejectionModal({ rejections, brand, onClose }) {
  if (!rejections.length) return null;

  return (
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
                {rejections.length === 1
                  ? "1 file was rejected — it didn't appear to be artwork."
                  : `${rejections.length} files were rejected by the AI.`}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto bg-gray-50 flex-1">
          <p className="text-[12px] font-semibold text-[#0F172A] mb-3 uppercase tracking-wider">Rejected Files</p>
          <div className="flex flex-col gap-2.5">
            {rejections.map((r, i) => (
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
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl text-white font-bold text-[13px] transition-colors text-center"
            style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
