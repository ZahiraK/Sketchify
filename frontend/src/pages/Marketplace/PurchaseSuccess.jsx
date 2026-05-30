import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Check, DownloadCloud, AlertCircle, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import axiosInstance from "../../api/axios";
import { downloadPurchaseFile } from "../../utils/downloadPurchase";

const PurchaseSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get("session_id");
  const fallbackToken = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("verifying");
  const [purchase, setPurchase] = useState(null);

  useEffect(() => {
    if (fallbackToken && sessionId === "owned") {
      setStatus("success");
      setPurchase({ download_token: fallbackToken });
      setLoading(false);
      return;
    }

    if (!sessionId) {
      navigate("/marketplace");
      return;
    }

    const verify = async () => {
      try {
        let attempts = 0;
        let found = null;

        while (attempts < 5 && !found) {
          try {
            const res = await axiosInstance.get(`/marketplace/purchases?session_id=${sessionId}`);
            if (res.data?.download_token) {
              found = res.data;
            }
          } catch (e) {
            if (e.response?.status !== 404) break;
          }

          if (!found) {
            attempts++;
            await new Promise((r) => setTimeout(r, 2000));
          }
        }

        if (found) {
          setPurchase(found);
          setStatus("success");
        } else {
          setStatus("delayed");
        }
      } catch {
        setStatus("error");
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [sessionId, fallbackToken, navigate]);

  const handleDownload = (format) => {
    if (!purchase?.download_token) return;
    const title = purchase.sketchbook?.title || "sketchify-purchase";
    const safeTitle = title.replace(/[^\w\-]+/g, "-").replace(/-+/g, "-");
    const licenseType = purchase.license_type || "personal";
    const ext = format === "zip" ? "zip" : "pdf";
    const defaultName = format === "license"
      ? `${safeTitle}-license-${licenseType}.pdf`
      : `${safeTitle}-${licenseType}.${ext}`;
    downloadPurchaseFile(purchase.download_token, format, defaultName);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4">
        <Loader2 size={40} className="animate-spin text-indigo-500 mb-6" />
        <h2 className="text-[20px] font-bold text-[#0F172A] mb-2">Verifying your purchase...</h2>
        <p className="text-[#8895A6] text-[14px]">Please don't close this page. We're securely generating your files.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] py-20 px-4 flex items-center justify-center">
      <div className="bg-white rounded-[32px] p-8 md:p-12 max-w-xl w-full border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] text-center animate-fadeIn">
        {status === "success" && (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-green-600" strokeWidth={3} />
            </div>
            <h1 className="text-[28px] md:text-[32px] font-extrabold text-[#0F172A] mb-3 tracking-tight">
              Purchase Successful!
            </h1>
            <p className="text-[#64748B] text-[15px] mb-10 leading-relaxed">
              Thank you for supporting independent artists. Your high-resolution download files are ready. An email receipt has also been sent to you.
            </p>

            <div className="space-y-4">
              <button
                onClick={() => handleDownload("pdf")}
                className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-indigo-100 bg-indigo-50 hover:bg-indigo-100 hover:border-indigo-200 transition-colors group cursor-pointer text-left"
              >
                <div className="flex flex-col">
                  <span className="text-[15px] font-bold text-indigo-900 group-hover:text-indigo-800">Download High-Res PDF</span>
                  <span className="text-[12px] text-indigo-600/80 mt-0.5">Assembled digital booklet for easy viewing</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-indigo-600 group-hover:scale-110 transition-transform">
                  <DownloadCloud size={20} />
                </div>
              </button>

              <button
                onClick={() => handleDownload("zip")}
                className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-colors group cursor-pointer text-left"
              >
                <div className="flex flex-col">
                  <span className="text-[15px] font-bold text-[#0F172A] group-hover:text-black">Download Original Images (ZIP)</span>
                  <span className="text-[12px] text-[#8895A6] mt-0.5">Raw high-quality image files for reference</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm text-gray-500 group-hover:scale-110 group-hover:text-[#0F172A] transition-transform">
                  <DownloadCloud size={20} />
                </div>
              </button>

              <button
                onClick={() => handleDownload("license")}
                className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-violet-100 bg-violet-50 hover:bg-violet-100 hover:border-violet-200 transition-colors group cursor-pointer text-left"
              >
                <div className="flex flex-col">
                  <span className="text-[15px] font-bold text-violet-900 group-hover:text-violet-800">Download License Certificate</span>
                  <span className="text-[12px] text-violet-600/80 mt-0.5">PDF proof of your purchase and usage rights</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-violet-600 group-hover:scale-110 transition-transform">
                  <ShieldCheck size={20} />
                </div>
              </button>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <p className="text-[12px] text-[#8895A6] mb-4">
                Download links expire in 72 hours. You can refresh them from your Library.
              </p>
              <button
                onClick={() => navigate("/library?tab=purchases")}
                className="text-indigo-600 font-bold text-[14px] hover:text-indigo-800 flex items-center justify-center gap-2 mx-auto"
              >
                Go to Library <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}

        {status === "delayed" && (
          <>
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={40} className="text-amber-600" />
            </div>
            <h1 className="text-[28px] md:text-[32px] font-extrabold text-[#0F172A] mb-3 tracking-tight">
              Payment Received
            </h1>
            <p className="text-[#64748B] text-[15px] mb-8 leading-relaxed">
              We've received your payment, but file generation is taking a little longer than usual.
            </p>
            <button
              onClick={() => navigate("/library?tab=purchases")}
              className="px-8 py-3.5 bg-[#0F172A] text-white font-bold rounded-xl hover:bg-black transition-all shadow-md active:scale-95"
            >
              Go to Library
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={40} className="text-red-600" />
            </div>
            <h1 className="text-[28px] font-extrabold text-[#0F172A] mb-3">Verification Error</h1>
            <p className="text-[#64748B] text-[15px] mb-8">
              We couldn't verify your purchase session. If you were charged, please contact support.
            </p>
            <button
              onClick={() => navigate("/marketplace")}
              className="px-8 py-3.5 bg-gray-100 text-[#0F172A] font-bold rounded-xl hover:bg-gray-200 transition-colors"
            >
              Return to Marketplace
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PurchaseSuccess;
