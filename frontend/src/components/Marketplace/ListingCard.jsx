import React from "react";
import { Star, Download, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ListingCard = ({ listing }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/marketplace/${listing.artist?.username}/${listing.id}`)}
      className="group flex flex-col cursor-pointer"
    >
      {/* Cover image container */}
      <div className="relative aspect-[3/4] rounded-2xl bg-gray-100 overflow-hidden mb-3 shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-gray-100 group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] group-hover:-translate-y-1 transition-all duration-300">
        
        {/* Boosted badge */}
        {listing.is_boosted && (
          <div className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-[#0F172A] text-white text-[10px] font-bold rounded-full flex items-center gap-1 uppercase tracking-wider">
            <Sparkles size={10} className="text-amber-400" /> PRO
          </div>
        )}

        <img 
          src={listing.cover} 
          alt={listing.title} 
          className="w-full h-full object-cover relative z-0" 
        />
        
        {/* Soft gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <div className="w-full flex justify-between items-center text-white">
            <div className="flex items-center gap-1.5 text-[12px] font-medium">
              <Download size={14} /> {listing.total_sales > 0 ? listing.total_sales : "New"}
            </div>
            <div className="flex items-center gap-1 text-[12px] font-medium">
              <Star size={12} fill="currentColor" className="text-amber-400" /> {listing.likes_count}
            </div>
          </div>
        </div>
      </div>

      {/* Info container */}
      <div className="flex px-1 gap-3">
        {/* Avatar */}
        <img 
          src={listing.artist?.avatar} 
          alt={listing.artist?.display_name} 
          className="w-8 h-8 rounded-full object-cover border border-gray-200 mt-1"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-bold text-[#0F172A] truncate group-hover:text-indigo-600 transition-colors">
            {listing.title}
          </h3>
          <p className="text-[12px] text-[#8895A6] truncate mb-1">
            by {listing.artist?.display_name}
          </p>
          <div className="flex gap-2">
            <span className="text-[13px] font-bold text-[#0F172A]">
              ${listing.price_personal}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
