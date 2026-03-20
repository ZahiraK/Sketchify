import React from "react";

const SketchbookCardSkeleton = () => (
  <div className="flex flex-col animate-pulse">
    <div className="rounded-xl aspect-[3/4] bg-gray-200 mb-3" />
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
    <div className="h-3 bg-gray-100 rounded w-1/2" />
  </div>
);

export default SketchbookCardSkeleton;
