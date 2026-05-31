import React, { useState, useEffect } from "react";
import { DownloadCloud, ExternalLink, ShieldCheck, Download, Loader2, RefreshCw, BookOpen } from "lucide-react";
import axiosInstance from "../../api/axios";
import { downloadPurchaseFile } from "../../utils/downloadPurchase";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { formatCurrency } from "../../utils/currency";

export function PurchasesPanel({ embedded = false }) {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshingId, setRefreshingId] = useState(null);
  const navigate = useNavigate();

  const fetchPurchases = async () => {
    try {
      const res = await axiosInstance.get("/marketplace/purchases");
      setPurchases(res.data?.data ?? []);
    } catch {
      toast.error("Failed to load purchases");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleDownload = (token, format, title, licenseType) => {
    if (!token) {
      toast.error("Download link expired. Refresh your link below.");
      return;
    }
    const safeTitle = (title || "sketchbook").replace(/[^\w\-]+/g, "-").replace(/-+/g, "-");
    const ext = format === "zip" ? "zip" : "pdf";
    const filename = format === "license"
      ? `${safeTitle}-license-${licenseType}.pdf`
      : `${safeTitle}-${licenseType}.${ext}`;
    downloadPurchaseFile(token, format, filename);
  };

  const handleRefreshToken = async (purchaseId) => {
    setRefreshingId(purchaseId);
    try {
      const res = await axiosInstance.post(`/marketplace/purchases/${purchaseId}/refresh-token`);
      setPurchases((prev) =>
        prev.map((p) =>
          p.id === purchaseId
            ? {
                ...p,
                download_token: res.data.download_token,
                token_valid: true,
                token_expires_at: res.data.token_expires_at,
              }
            : p
        )
      );
      toast.success("Download link refreshed for 72 hours.");
    } catch {
      toast.error("Could not refresh download link.");
    } finally {
      setRefreshingId(null);
    }
  };

  if (loading) {
    return (
      <div className={`flex justify-center ${embedded ? "py-16" : "py-20"}`}>
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  const body = (
    <>
      {!embedded && (
        <div className="mb-6 md:mb-8">
          <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight mb-1">
            Purchases
          </h2>
          <p className="text-[#8895A6] text-[13px]">
            Download files for sketchbooks you bought on the marketplace.
          </p>
        </div>
      )}

      {purchases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm flex flex-col items-center">
          <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <DownloadCloud size={22} className="text-gray-400" />
          </div>
          <h3 className="text-[16px] font-bold text-[#0F172A] mb-2">No purchases yet</h3>
          <p className="text-[#8895A6] text-[13px] max-w-sm mb-5">
            When you buy a sketchbook on the marketplace, your download links appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate("/marketplace")}
            className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-[13px] rounded-xl hover:bg-indigo-500 transition-colors"
          >
            Browse marketplace
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {purchases.map((purchase) => {
            const sb = purchase.sketchbook;
            const isCommercial = purchase.license_type === "commercial";
            const cover = sb?.cover;
            const artistUsername = sb?.artist_username;
            const listingUrl = sb?.id && artistUsername
              ? `/marketplace/${artistUsername}/${sb.id}`
              : null;
            const readUrl = sb?.id && artistUsername
              ? `/profile/${artistUsername}/sketchbook/${sb.id}/read`
              : null;

            return (
              <div
                key={purchase.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                <div className="h-28 bg-gray-50 relative flex items-center justify-center border-b border-gray-100 overflow-hidden">
                  {cover && (
                    <div
                      className="absolute inset-0 bg-cover bg-center blur-md opacity-30 scale-110"
                      style={{ backgroundImage: `url(${cover})` }}
                    />
                  )}
                  {cover ? (
                    <img src={cover} alt="" className="h-[115%] rotate-3 drop-shadow-md relative z-10 object-cover" />
                  ) : (
                    <div className="w-14 h-18 rounded-md shadow-md bg-indigo-500 relative z-10 -rotate-3" />
                  )}
                  <div className="absolute top-2.5 left-2.5 z-20">
                    {isCommercial ? (
                      <span className="px-2 py-0.5 bg-green-100/90 border border-green-200 text-green-700 text-[9px] font-bold rounded uppercase tracking-wider flex items-center gap-1">
                        <ShieldCheck size={10} /> Commercial
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-white/90 border border-gray-200 text-gray-600 text-[9px] font-bold rounded uppercase tracking-wider">
                        Personal
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="text-[15px] font-bold text-[#0F172A] truncate" title={sb?.title}>
                    {sb?.title || "Deleted Sketchbook"}
                  </h3>
                  <p className="text-[12px] text-[#8895A6] mt-0.5 flex justify-between gap-2">
                    <span className="truncate">by {sb?.artist || "Unknown"}</span>
                    <span className="shrink-0">{formatCurrency(purchase.amount_paid)}</span>
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => handleDownload(purchase.download_token, "pdf", sb?.title, purchase.license_type)}
                      disabled={!purchase.token_valid}
                      className="flex items-center justify-center gap-1 py-2 bg-gray-50 hover:bg-indigo-50 border border-gray-100 rounded-lg text-[12px] font-bold disabled:opacity-50"
                    >
                      <Download size={13} /> PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(purchase.download_token, "zip", sb?.title, purchase.license_type)}
                      disabled={!purchase.token_valid}
                      className="flex items-center justify-center gap-1 py-2 bg-gray-50 hover:bg-indigo-50 border border-gray-100 rounded-lg text-[12px] font-bold disabled:opacity-50"
                    >
                      <Download size={13} /> ZIP
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(purchase.download_token, "license", sb?.title, purchase.license_type)}
                      disabled={!purchase.token_valid}
                      className="flex items-center justify-center gap-1 py-2 bg-violet-50 hover:bg-violet-100 border border-violet-100 rounded-lg text-[12px] font-bold text-violet-700 disabled:opacity-50"
                    >
                      <ShieldCheck size={13} /> License
                    </button>
                  </div>

                  {!purchase.token_valid && (
                    <button
                      type="button"
                      onClick={() => handleRefreshToken(purchase.id)}
                      disabled={refreshingId === purchase.id}
                      className="w-full mt-2 flex items-center justify-center gap-1 py-2 text-indigo-600 text-[12px] font-semibold"
                    >
                      <RefreshCw size={13} className={refreshingId === purchase.id ? "animate-spin" : ""} />
                      Refresh link
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100">
                    {readUrl && (
                      <button
                        type="button"
                        onClick={() => navigate(readUrl)}
                        className="flex items-center justify-center gap-1 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg text-[12px] font-bold text-indigo-700"
                      >
                        <BookOpen size={13} /> Read online
                      </button>
                    )}
                    {listingUrl && (
                      <button
                        type="button"
                        onClick={() => navigate(listingUrl)}
                        className="flex items-center justify-center gap-1 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-lg text-[12px] font-bold text-[#334155]"
                      >
                        <ExternalLink size={13} /> Listing
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );

  if (embedded) {
    return body;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Header />
      <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-6xl mx-auto w-full">{body}</main>
      <Footer />
    </div>
  );
}

const MyPurchases = () => <PurchasesPanel />;

export default MyPurchases;
