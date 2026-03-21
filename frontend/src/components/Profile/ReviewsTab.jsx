import React from "react";
import { Star } from "lucide-react";

const Stars = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <svg
        key={s}
        className="w-3 h-3"
        fill={s <= Math.round(rating) ? "#F59E0B" : "#E5E7EB"}
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.163c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118L10 14.347l-3.951 2.778c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.062 9.384c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.951-.69L9.05 2.928z" />
      </svg>
    ))}
  </div>
);

const ReviewItem = ({ review }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 hover:shadow-sm transition-shadow">
    <div className="flex items-start justify-between gap-3 mb-3">
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
          {review.reviewer.avatar_url ? (
            <img
              src={review.reviewer.avatar_url}
              alt={review.reviewer.display_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-bold text-gray-400 text-[13px]">
              {review.reviewer.display_name?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <p className="font-semibold text-[#0F172A] text-[13px]">
            {review.reviewer.display_name || review.reviewer.username}
          </p>
          <p className="text-[#8895A6] text-[11px]">{review.created_at}</p>
        </div>
      </div>
      <Stars rating={review.rating} />
    </div>

    {review.comment && (
      <p className="text-[#0F172A] text-[13px] leading-relaxed">{review.comment}</p>
    )}

    <p className="text-[#8895A6] text-[11px] mt-2 font-medium">
      on <span className="text-[#0F172A]">{review.sketchbook.title}</span>
    </p>
  </div>
);

const ReviewsTab = ({ reviews }) => {
  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-gray-100">
          <Star size={28} className="text-gray-300" />
        </div>
        <p className="text-[#8895A6] text-[14px] font-medium">No reviews yet</p>
        <p className="text-[#CBD5E1] text-[12px] mt-1">
          Reviews will appear here after purchases
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {reviews.map((review) => (
        <ReviewItem key={review.id} review={review} />
      ))}
    </div>
  );
};

export default ReviewsTab;
