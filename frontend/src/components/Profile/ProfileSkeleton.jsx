import React from "react";

const ProfileSkeleton = () => (
  <div className="animate-pulse max-w-5xl mx-auto px-4 py-8 md:py-12">

    {/* Header skeleton */}
    <div className="flex flex-col items-center gap-4 mb-10">
      <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gray-200" />
      <div className="h-6 w-40 bg-gray-200 rounded-full" />
      <div className="h-3 w-24 bg-gray-100 rounded-full" />
      <div className="h-3 w-64 bg-gray-100 rounded-full" />
      <div className="h-3 w-52 bg-gray-100 rounded-full" />
      <div className="flex gap-3 mt-2">
        <div className="h-10 w-32 bg-gray-200 rounded-xl" />
        <div className="h-10 w-28 bg-gray-100 rounded-xl" />
      </div>
      {/* Stats */}
      <div className="flex items-center gap-8 mt-2">
        <div className="flex flex-col items-center gap-1">
          <div className="h-6 w-14 bg-gray-200 rounded-full" />
          <div className="h-2 w-12 bg-gray-100 rounded-full" />
        </div>
        <div className="w-px h-8 bg-gray-200" />
        <div className="flex flex-col items-center gap-1">
          <div className="h-6 w-14 bg-gray-200 rounded-full" />
          <div className="h-2 w-12 bg-gray-100 rounded-full" />
        </div>
        <div className="w-px h-8 bg-gray-200" />
        <div className="flex flex-col items-center gap-1">
          <div className="h-6 w-14 bg-gray-200 rounded-full" />
          <div className="h-2 w-12 bg-gray-100 rounded-full" />
        </div>
      </div>
    </div>

    {/* Tabs skeleton */}
    <div className="flex gap-6 border-b border-gray-200 mb-8">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-4 w-24 bg-gray-200 rounded-full mb-3" />
      ))}
    </div>

    {/* Grid skeleton */}
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] rounded-xl bg-gray-200 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
          <div className="h-2 bg-gray-100 rounded w-1/2" />
        </div>
      ))}
    </div>
  </div>
);

export default ProfileSkeleton;
