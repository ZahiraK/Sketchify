import React, { useState, useEffect } from "react";
import { DownloadCloud, ExternalLink, ShieldCheck, Download, Loader2 } from "lucide-react";
import axiosInstance from "../../api/axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const MyPurchases = ({ brand = "#6366F1" }) => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const res = await axiosInstance.get("/marketplace/purchases");
        setPurchases(res.data);
      } catch (err) {
        toast.error("Failed to load purchases");
      } finally {
        setLoading(false);
      }
    };
    fetchPurchases();
  }, []);

  const handleDownload = (token, format) => {
    if (!token) {
      toast.error("Download token is invalid.");
      return;
    }
    window.open(`http://127.0.0.1:8000/api/download/${token}?format=${format}`, "_blank");
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center py-20 px-4 md:px-8 max-w-6xl mx-auto w-full">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-6xl mx-auto w-full animate-fadeIn">
      
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="mb-6 md:mb-8">
        <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight mb-1">
          My Library
        </h2>
        <p className="text-[#8895A6] text-[13px]">
          Access all the sketchbooks you've purchased on the marketplace.
        </p>
      </div>

      {/* ── Purchases List ─────────────────────────────────────────────────── */}
      {purchases.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <DownloadCloud size={24} className="text-gray-400" />
          </div>
          <h3 className="text-[18px] font-bold text-[#0F172A] mb-2">No purchases yet</h3>
          <p className="text-[#8895A6] text-[14px] max-w-sm mb-6">
            When you buy sketchbooks from the marketplace, they will securely appear here for unlimited access.
          </p>
          <button 
            onClick={() => navigate("/marketplace")}
            className="px-6 py-3 bg-indigo-600 text-white font-bold text-[14px] rounded-xl hover:bg-indigo-500 transition-colors"
          >
            Explore Marketplace
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {purchases.map(purchase => {
            const sb = purchase.sketchbook;
            const isCommercial = purchase.license_type === "commercial";
            
            return (
              <div key={purchase.id} className="bg-white rounded-3xl border border-gray-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden group hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all">
                
                {/* Visual Header */}
                <div 
                  className="h-32 bg-gray-50 relative flex items-center justify-center border-b border-gray-100 overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/profile/${sb?.artist?.username}/sketchbook/${sb?.id}/read`)}
                >
                  {/* Blurry background */}
                  {sb?.cover_image_url && (
                    <div 
                      className="absolute inset-0 bg-cover bg-center blur-md opacity-30 scale-110" 
                      style={{ backgroundImage: `url(${sb.cover_image_url})` }} 
                    />
                  )}
                  {/* Actual Cover */}
                  {sb?.cover_image_url ? (
                    <img src={sb.cover_image_url} alt="Cover" className="h-[120%] rotate-3 drop-shadow-md relative z-10" />
                  ) : (
                    <div className="w-16 h-20 rounded-md shadow-md bg-indigo-500 relative z-10 -rotate-3" />
                  )}
                  
                  {/* License Badge */}
                  <div className="absolute top-3 left-3 z-20">
                    {isCommercial ? (
                      <span className="px-2 py-1 bg-green-100/90 backdrop-blur-sm border border-green-200 text-green-700 text-[9px] font-bold rounded uppercase tracking-wider flex items-center gap-1 shadow-sm">
                        <ShieldCheck size={10} /> Commercial
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-600 text-[9px] font-bold rounded uppercase tracking-wider shadow-sm">
                        Personal Use
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4">
                    <h3 
                      className="text-[16px] font-bold text-[#0F172A] leading-tight mb-1 truncate cursor-pointer hover:text-indigo-600 transition-colors"
                      onClick={() => navigate(`/profile/${sb?.artist?.username}/sketchbook/${sb?.id}/read`)}
                      title={sb?.title}
                    >
                      {sb?.title || "Deleted Sketchbook"}
                    </h3>
                    <p className="text-[12px] text-[#8895A6] flex justify-between items-center">
                      <span>by {sb?.artist?.display_name || "Unknown"}</span>
                      <span>${purchase.amount_total} USD</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleDownload(purchase.download_token, "pdf")}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gray-50 hover:bg-indigo-50 text-[#0F172A] hover:text-indigo-700 border border-gray-100 hover:border-indigo-100 rounded-xl text-[12px] font-bold transition-colors"
                      title="Download PDF booklet"
                    >
                      <Download size={14} /> PDF
                    </button>
                    <button 
                      onClick={() => handleDownload(purchase.download_token, "zip")}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gray-50 hover:bg-indigo-50 text-[#0F172A] hover:text-indigo-700 border border-gray-100 hover:border-indigo-100 rounded-xl text-[12px] font-bold transition-colors"
                      title="Download original images"
                    >
                      <Download size={14} /> ZIP
                    </button>
                  </div>
                  
                  {/* Read Online CTA */}
                  {sb && (
                    <button 
                      onClick={() => navigate(`/profile/${sb?.artist?.username}/sketchbook/${sb?.id}/read`)}
                      className="w-full mt-2 flex items-center justify-center gap-1.5 py-2.5 text-[#64748B] hover:text-[#0F172A] text-[12px] font-semibold transition-colors"
                    >
                      <ExternalLink size={14} /> Read Online
                    </button>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyPurchases;
