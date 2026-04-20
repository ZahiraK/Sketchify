import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ArrowUpRight, Sparkles } from "lucide-react";

const ListingCard = ({ listing }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);

  const handleClick = () => {
    navigate(`/marketplace/${listing.artist?.username}/${listing.id}`);
  };

  return (
    <div className="flex flex-col cursor-pointer group" onClick={handleClick}>
      {/* Cover image */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-100 aspect-[4/3] mb-3">
        {listing.is_boosted && (
          <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
            <Sparkles size={9} className="text-amber-400" /> PRO
          </div>
        )}

        <img
          src={listing.cover}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&h=300&fit=crop";
          }}
        />

        {/* Arrow badge on hover */}
        <button
          className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
          onClick={(e) => { e.stopPropagation(); handleClick(); }}
        >
          <ArrowUpRight size={13} className="text-gray-700" />
        </button>
      </div>

      {/* Info row */}
      <div className="flex items-start justify-between px-0.5">
        <div className="flex-1 min-w-0">
          <h3 className="text-[14px] font-semibold text-gray-900 truncate leading-snug group-hover:text-indigo-600 transition-colors">
            {listing.title}
          </h3>
          <p className="text-[12px] text-gray-400 mt-0.5">
            By {listing.artist?.display_name || listing.artist?.username}
          </p>
          <p className="text-[13px] font-bold text-gray-900 mt-1">
            {listing.price_personal} MAD
          </p>
        </div>

        {/* Likes */}
        <div className="flex flex-col items-center gap-0.5 ml-2 shrink-0 mt-0.5">
          <button
            onClick={(e) => { e.stopPropagation(); setLiked((l) => !l); }}
            className="focus:outline-none"
          >
            <Heart
              size={14}
              className={`transition-colors ${
                liked ? "fill-red-500 text-red-500" : "text-gray-300 hover:text-red-400"
              }`}
            />
          </button>
          <span className="text-[10px] text-gray-400 font-medium leading-none">
            {((listing.likes_count || 0) / 1000).toFixed(0)}k
          </span>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
