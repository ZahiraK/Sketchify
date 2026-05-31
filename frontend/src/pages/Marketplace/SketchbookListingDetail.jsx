import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, Check, ArrowLeft, ArrowRight, ShieldCheck, DownloadCloud, Image as ImageIcon, Sparkles, Loader2 } from "lucide-react";
import axiosInstance from "../../api/axios";
import { downloadPurchaseFile } from "../../utils/downloadPurchase";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { formatCurrency } from "../../utils/currency";

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === "string" && tags.trim()) {
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? parsed : [tags];
    } catch {
      return [tags];
    }
  }
  return [];
}

const SketchbookListingDetail = () => {
  const { username, slug } = useParams(); /* slug is actually ID here, matching route :username/:id */
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get(`/marketplace/${username}/${slug}`);
        setData(res.data);
      } catch (err) {
        toast.error("Listing not found.");
        navigate("/marketplace");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [username, slug, navigate]);

  const handleCheckout = async (licenseType) => {
    if (!user) {
      toast("Please log in to purchase sketchbooks.", { icon: "🔒" });
      navigate("/auth", { state: { returnTo: window.location.pathname } });
      return;
    }

    setCheckoutLoading(licenseType);
    try {
      const res = await axiosInstance.post("/marketplace/checkout", {
        sketchbook_id: data.sketchbook.id,
        license_type: licenseType
      });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      }
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.download_token) {
        toast("You already own this license! Taking you to downloads...", { icon: "🎉" });
        // Use generic success page which handles token
        navigate(`/marketplace/purchase/success?session_id=owned&token=${err.response.data.download_token}`);
      } else {
        toast.error(err.response?.data?.message || "Checkout failed");
      }
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!data?.sketchbook) {
    return null;
  }

  const { sketchbook, related, owned_purchases: ownedPurchases = [] } = data;
  const ownedLicenses = sketchbook.owned_licenses || [];
  const techniqueTags = normalizeTags(sketchbook.technique_tags);

  const ownsPersonal = ownedLicenses.includes("personal");
  const ownsCommercial = ownedLicenses.includes("commercial");

  const purchaseFor = (licenseType) =>
    ownedPurchases.find((p) => p.license_type === licenseType);

  const handleDownload = (licenseType, format) => {
    const purchase = purchaseFor(licenseType);
    if (!purchase?.download_token) {
      toast.error("Download link expired. Open your Library to refresh it.");
      navigate("/library?tab=purchases");
      return;
    }
    const safeTitle = (sketchbook.title || "sketchbook").replace(/[^\w\-]+/g, "-").replace(/-+/g, "-");
    const ext = format === "zip" ? "zip" : "pdf";
    const filename = format === "license"
      ? `${safeTitle}-license-${licenseType}.pdf`
      : `${safeTitle}-${licenseType}.${ext}`;
    downloadPurchaseFile(purchase.download_token, format, filename);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 font-sans text-[#0F172A]">
      
      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[13px] font-bold text-[#8895A6] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft size={16} /> Back to Browse
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-8 md:pt-12">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-20 items-start">
          
          {/* ── Left Column: Preview & Description ─────────────────────────── */}
          <div className="space-y-12">
            
            {/* Main Cover & Preview CTA */}
            <div className="bg-white p-4 md:p-8 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative">
              <div className="aspect-[4/3] bg-gray-50 rounded-2xl overflow-hidden mb-6 relative group border border-gray-100 flex items-center justify-center">
                <img 
                  src={sketchbook.cover} 
                  alt={sketchbook.title} 
                  className="w-auto h-full object-contain drop-shadow-xl p-4" 
                />
                
                {/* Overlay Play Button */}
                <div 
                  onClick={() => navigate(`/profile/${sketchbook.artist.username}/sketchbook/${sketchbook.id}/read`)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-[2px]"
                >
                  <button className="flex items-center gap-3 px-6 py-3 bg-white/95 text-black rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-transform">
                    <ImageIcon size={18} /> Look Inside (3D Preview)
                  </button>
                </div>
              </div>

              {/* Page Peeks */}
              <div className="grid grid-cols-6 gap-2">
                {sketchbook.pages.map((p, i) => (
                  <div key={i} className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden border border-gray-200 opacity-80 hover:opacity-100 transition-opacity cursor-crosshair">
                    <img src={p.thumbnail} className="w-full h-full object-cover" alt={`Page ${i+1}`} />
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-slate max-w-none">
              <h2 className="text-[24px] font-bold text-[#0F172A] mb-4 tracking-tight">About this Sketchbook</h2>
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm leading-relaxed text-[#334155] text-[15px] whitespace-pre-wrap">
                {sketchbook.marketplace_description || sketchbook.description || "No description provided."}
                
                <div className="mt-8 pt-8 border-t border-gray-100 grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[11px] font-bold text-[#8895A6] uppercase tracking-wider mb-1">Style/Technique</p>
                    <div className="flex flex-wrap gap-1.5">
                      {techniqueTags.length ? techniqueTags.map(t => (
                        <span key={t} className="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[12px] font-medium text-[#64748B]">{t}</span>
                      )) : <span className="text-[13px]">Unspecified</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#8895A6] uppercase tracking-wider mb-1">Format</p>
                    <p className="text-[14px] font-medium flex items-center gap-2 pt-1"><DownloadCloud size={16} className="text-indigo-500" /> Digital PDF & ZIP</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Purchase Cards ───────────────────────────────── */}
          <div className="lg:sticky lg:top-24 space-y-6">
            
            {/* Title & Artist */}
            <div>
              {!!sketchbook.is_boosted && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-600 text-[11px] font-bold rounded-lg uppercase tracking-wider mb-4 border border-amber-100">
                  <Sparkles size={12} className="text-amber-500" /> PRO Seller
                </div>
              )}
              <h1 className="text-[32px] md:text-[40px] font-extrabold tracking-tight leading-[1.1] mb-6">
                {sketchbook.title}
              </h1>
              
              <div 
                onClick={() => navigate(`/profile/${sketchbook.artist.username}`)}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm cursor-pointer hover:border-indigo-200 transition-colors group"
              >
                <img src={sketchbook.artist.avatar} alt="Avatar" className="w-12 h-12 rounded-full border border-gray-200" />
                <div className="flex-1">
                  <p className="text-[14px] font-bold text-[#0F172A] group-hover:text-indigo-600 transition-colors">
                    {sketchbook.artist.display_name}
                  </p>
                  <p className="text-[12px] text-[#8895A6]">@{sketchbook.artist.username}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>

            {/* Action Buttons: Preview */}
            <div className="pt-2 space-y-3">
              <button 
                onClick={() => navigate(`/profile/${sketchbook.artist.username}/sketchbook/${sketchbook.id}/read`)}
                className="w-full py-3.5 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 active:scale-[0.98] shadow-md"
              >
                <ImageIcon size={18} /> Read Online (Free)
              </button>

              {ownedLicenses.length > 0 && (
                <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
                  <p className="text-[13px] font-bold text-green-700 mb-1">
                    You own: {ownedLicenses.map((l) => l.charAt(0).toUpperCase() + l.slice(1)).join(" & ")} license{ownedLicenses.length > 1 ? "s" : ""}
                  </p>
                  <p className="text-[12px] text-green-600/80">
                    Download your files below or manage them in your Library.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/library?tab=purchases")}
                    className="mt-3 text-[12px] font-bold text-green-700 hover:text-green-800 underline underline-offset-2"
                  >
                    Open Library →
                  </button>
                </div>
              )}
            </div>

            {/* License Cards */}
            <div className="space-y-4 pt-4">
              
              {/* Personal License */}
              {sketchbook.price_personal != null && (
                <div className="bg-white rounded-3xl border-2 border-indigo-500 p-1 relative shadow-[0_8px_24px_rgba(99,102,241,0.12)]">
                  <div className="absolute -top-3 left-6 px-3 py-0.5 bg-indigo-500 text-white text-[11px] font-bold rounded-full uppercase tracking-wider">
                    Most Popular
                  </div>
                  <div className="p-5 md:p-6 pb-5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-[18px] font-bold text-[#0F172A]">Personal Use</h3>
                        <p className="text-[13px] text-[#8895A6] mt-1">For study & inspiration</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[24px] font-extrabold text-[#0F172A]">{formatCurrency(sketchbook.price_personal)}</span>
                        <span className="text-[12px] text-[#8895A6] font-medium block">Personal license</span>
                      </div>
                    </div>
                    
                    <ul className="space-y-2.5 mb-6">
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <Check size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" /> Includes high-res PDF and ZIP folder
                      </li>
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <Check size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" /> Includes license certificate for your records
                      </li>
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <Check size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" /> Unlimited personal viewing and study
                      </li>
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <Check size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" /> Non-commercial fan art permitted
                      </li>
                    </ul>

                    <button
                      onClick={() => handleCheckout("personal")}
                      disabled={checkoutLoading || ownsPersonal}
                      className={`w-full py-3.5 font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98] ${
                        ownsPersonal
                          ? "bg-green-50 text-green-700 border-2 border-green-200 cursor-default"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      }`}
                    >
                      {checkoutLoading === "personal" ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : ownsPersonal ? (
                        "Owned — Personal License"
                      ) : (
                        "Buy Personal License"
                      )}
                    </button>

                    {ownsPersonal && (
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => handleDownload("personal", "pdf")}
                          className="py-2.5 bg-white border border-green-200 rounded-lg text-[12px] font-bold text-green-700 hover:bg-green-50 flex items-center justify-center gap-1.5"
                        >
                          <DownloadCloud size={14} /> PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload("personal", "zip")}
                          className="py-2.5 bg-white border border-green-200 rounded-lg text-[12px] font-bold text-green-700 hover:bg-green-50 flex items-center justify-center gap-1.5"
                        >
                          <DownloadCloud size={14} /> ZIP
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload("personal", "license")}
                          className="py-2.5 bg-violet-50 border border-violet-200 rounded-lg text-[12px] font-bold text-violet-700 hover:bg-violet-100 flex items-center justify-center gap-1.5"
                        >
                          <ShieldCheck size={14} /> License
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Commercial License */}
              {sketchbook.price_commercial != null && (
                <div className="bg-white rounded-3xl border border-gray-200 p-1 hover:border-gray-300 transition-colors">
                  <div className="p-5 md:p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-[18px] font-bold text-[#0F172A]">Commercial Use</h3>
                        <p className="text-[13px] text-[#8895A6] mt-1">For client & paid projects</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[20px] font-extrabold text-[#0F172A]">{formatCurrency(sketchbook.price_commercial)}</span>
                        <span className="text-[12px] text-[#8895A6] font-medium block">Commercial license</span>
                      </div>
                    </div>
                    
                    <ul className="space-y-2.5 mb-6">
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <ShieldCheck size={16} className="text-green-500 flex-shrink-0 mt-0.5" /> Includes License Certificate for your records
                      </li>
                      <li className="flex items-start gap-2.5 text-[13px] text-[#334155] leading-snug">
                        <ShieldCheck size={16} className="text-green-500 flex-shrink-0 mt-0.5" /> Use as reference for paid client work & advertising
                      </li>
                    </ul>

                    <button
                      onClick={() => handleCheckout("commercial")}
                      disabled={checkoutLoading || ownsCommercial}
                      className={`w-full py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98] ${
                        ownsCommercial
                          ? "bg-green-50 text-green-700 border-2 border-green-200 cursor-default"
                          : "bg-white border-2 border-gray-200 hover:border-gray-300 text-[#0F172A]"
                      }`}
                    >
                      {checkoutLoading === "commercial" ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : ownsCommercial ? (
                        "Owned — Commercial License"
                      ) : (
                        "Buy Commercial License"
                      )}
                    </button>

                    {ownsCommercial && (
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => handleDownload("commercial", "pdf")}
                          className="py-2.5 bg-white border border-green-200 rounded-lg text-[12px] font-bold text-green-700 hover:bg-green-50 flex items-center justify-center gap-1.5"
                        >
                          <DownloadCloud size={14} /> PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload("commercial", "zip")}
                          className="py-2.5 bg-white border border-green-200 rounded-lg text-[12px] font-bold text-green-700 hover:bg-green-50 flex items-center justify-center gap-1.5"
                        >
                          <DownloadCloud size={14} /> ZIP
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload("commercial", "license")}
                          className="py-2.5 bg-violet-50 border border-violet-200 rounded-lg text-[12px] font-bold text-violet-700 hover:bg-violet-100 flex items-center justify-center gap-1.5"
                        >
                          <ShieldCheck size={14} /> License
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Trust badge */}
            <div className="flex items-center justify-center gap-2 text-[12px] text-[#8895A6] pt-2">
              <ShieldCheck size={14} /> Secure payment powered by Stripe
            </div>

          </div>
        </div>
      </div>

      {related?.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 md:px-8 pb-16">
          <h2 className="text-[22px] font-bold text-[#0F172A] mb-6">Related Listings</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/marketplace/${item.artist?.username}/${item.id}`)}
                className="text-left bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] bg-gray-100">
                  {item.cover && <img src={item.cover} alt={item.title} className="w-full h-full object-cover" />}
                </div>
                <div className="p-4">
                  <p className="font-bold text-[14px] text-[#0F172A] truncate">{item.title}</p>
                  <p className="text-[12px] text-[#8895A6] mt-1">by {item.artist?.display_name}</p>
                  <p className="text-[13px] font-bold text-indigo-600 mt-2">{formatCurrency(item.price_personal)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SketchbookListingDetail;
