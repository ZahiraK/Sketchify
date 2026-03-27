import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { BookOpen, Heart, Eye, ChevronLeft, ArrowRight, Tag, Lock, DollarSign } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const StorefrontSketchbook = ({ backToPrefix = "" }) => {
  const { username, id } = useParams();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth?.user);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSketchbook = async () => {
      try {
        const res = await axiosInstance.get(`/profile/${username}/sketchbooks/${id}`);
        setData(res.data);
      } catch (err) {
        toast.error("Sketchbook not found or private.");
        navigate(`${backToPrefix}/profile/${username}`);
      } finally {
        setLoading(false);
      }
    };
    fetchSketchbook();
  }, [username, id, navigate, backToPrefix]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  const { sketchbook, pages, artist, is_paywalled } = data;
  const brand = artist.brand_color || "#6366F1";
  const coverImage = sketchbook.cover?.image;
  const coverColor = sketchbook.cover?.color || "#3B82F6";

  const handleOpenReader = () => {
    navigate(`${backToPrefix}/profile/${username}/sketchbook/${id}/read`);
  };

  const handlePurchaseMock = () => {
    toast.success("Mock Purchase Successful! Sketchbook Unlocked.");
    // In a real app, this would hit Stripe/PayPal, then reload the page
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-poppins pb-20">
      {/* ── Navbar Spacer / Back ────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(`${backToPrefix}/profile/${username}`)}
          className="flex items-center gap-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors"
        >
          <ChevronLeft size={16} />
          Back to {artist.display_name}'s Profile
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row gap-10 lg:gap-16 items-start mt-4">
        
        {/* ── Left: Cover & Previews ────────────────────────────────────────── */}
        <div className="w-full md:w-[400px] lg:w-[450px] flex-shrink-0">
          <div className="relative aspect-[3/4] rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden bg-white group cursor-pointer" onClick={handleOpenReader}>
            {coverImage ? (
              <img src={coverImage} alt={sketchbook.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <div className="w-full h-full" style={{ backgroundColor: coverColor }} />
            )}
            
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-md shadow-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                <BookOpen size={24} style={{ color: brand }} />
              </div>
            </div>
          </div>

          {/* Mini preview strip */}
          <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2 custom-scrollbar">
            {pages.slice(0, 4).map((p, i) => (
              <div key={p.id} className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-sm flex-shrink-0 border border-gray-100 relative">
                <img src={p.thumbnail || p.display} alt="preview" className="w-full h-full object-cover" />
                {is_paywalled && i === 3 && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                    <Lock size={14} className="text-gray-800" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Details & Call to Action ─────────────────────────────── */}
        <div className="flex-1 w-full flex flex-col pt-2 md:pt-6">
          <div className="mb-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gray-200/50 text-gray-500">
              {sketchbook.category || "Sketchbook"}
            </span>
          </div>

          <h1 className="text-[28px] md:text-[36px] lg:text-[42px] font-bold text-[#0F172A] leading-tight mb-4 tracking-tight">
            {sketchbook.title}
          </h1>

          <div className="flex items-center gap-3 mb-8">
            <Link to={`${backToPrefix}/profile/${username}`} className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-100">
              {artist.avatar_url ? (
                <img src={artist.avatar_url} alt="artist" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: brand }}>
                  {artist.display_name[0].toUpperCase()}
                </div>
              )}
            </Link>
            <div>
              <p className="text-[13px] text-[#8895A6] font-medium leading-none mb-1">Created by</p>
              <Link to={`${backToPrefix}/profile/${username}`} className="text-[15px] font-bold text-[#0F172A] hover:underline" style={{ textDecorationColor: brand }}>
                {artist.display_name}
              </Link>
            </div>
          </div>

          <p className="text-[#475569] text-[15px] md:text-[16px] leading-relaxed mb-8 max-w-2xl whitespace-pre-wrap">
            {sketchbook.description || "No description provided."}
          </p>

          {/* Tags */}
          {sketchbook.technique_tags && sketchbook.technique_tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-10">
              {sketchbook.technique_tags.map((tag) => (
                <div key={tag} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 shadow-sm text-[12px] font-semibold text-[#64748B]">
                  <Tag size={12} />
                  {tag}
                </div>
              ))}
            </div>
          )}

          <hr className="border-gray-100 mb-8" />

          {/* Stats Bar */}
          <div className="flex items-center gap-8 mb-10 text-[#64748B]">
            <div className="flex items-center gap-2">
              <BookOpen size={18} />
              <span className="font-semibold text-[14px]">{sketchbook.page_count} Pages</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye size={18} />
              <span className="font-semibold text-[14px]">{sketchbook.views_count} Views</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart size={18} />
              <span className="font-semibold text-[14px]">{sketchbook.likes_count} Likes</span>
            </div>
          </div>

          {/* CTA Box */}
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-10" style={{ backgroundColor: brand }} />

            <div className="z-10 text-center md:text-left">
              {sketchbook.is_for_sale ? (
                <>
                  <p className="text-[13px] font-bold text-[#8895A6] uppercase tracking-wider mb-1">Full Access unlocks {sketchbook.page_count} pages</p>
                  <p className="text-[32px] font-extrabold text-[#0F172A] leading-none mb-1">
                    MAD {sketchbook.price}
                  </p>
                  {is_paywalled && <p className="text-[12px] text-amber-600 font-semibold bg-amber-50 inline-block px-2 py-1 rounded-md mt-1">Free 3-Page Preview Available</p>}
                </>
              ) : (
                <>
                  <p className="text-[13px] font-bold text-[#8895A6] uppercase tracking-wider mb-1">Public Sketchbook</p>
                  <p className="text-[28px] font-extrabold text-[#0F172A] leading-none">Free to Read</p>
                </>
              )}
            </div>

            <div className="z-10 flex flex-col sm:flex-row w-full md:w-auto gap-3">
              {sketchbook.is_for_sale && is_paywalled ? (
                <>
                  <button
                    onClick={handleOpenReader}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-[14px] transition-all bg-white text-[#0F172A] border-2 border-gray-200 hover:border-gray-300"
                  >
                    Read Preview
                  </button>
                  <button
                    onClick={handlePurchaseMock}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-white font-bold text-[14px] transition-all shadow-lg hover:opacity-90 hover:scale-[1.02]"
                    style={{ backgroundColor: brand, boxShadow: `0 8px 25px ${brand}40` }}
                  >
                    <DollarSign size={16} />
                    Buy Sketchbook
                  </button>
                </>
              ) : (
                <button
                  onClick={handleOpenReader}
                  className="w-full md:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-xl text-white font-bold text-[15px] transition-all shadow-lg hover:opacity-90 hover:scale-[1.02]"
                  style={{ backgroundColor: brand, boxShadow: `0 8px 25px ${brand}40` }}
                >
                  Open Sketchbook
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StorefrontSketchbook;
