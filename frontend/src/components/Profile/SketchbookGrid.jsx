import React from "react";
import { BookOpen } from "lucide-react";
import PublicSketchbookCard from "./PublicSketchbookCard";

const SketchbookGrid = ({ sketchbooks, username, brand, baseViewerPath = "" }) => {

  if (sketchbooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-gray-100">
          <BookOpen size={28} className="text-gray-300" />
        </div>
        <p className="text-[#8895A6] text-[14px] font-medium">No sketchbooks yet</p>
        <p className="text-[#CBD5E1] text-[12px] mt-1">
          This artist hasn't published any sketchbooks
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
      {sketchbooks.map((sketchbook) => (
        <PublicSketchbookCard
          key={sketchbook.id}
          sketchbook={sketchbook}
          username={username}
          brand={brand}
          baseViewerPath={baseViewerPath}
        />
      ))}
    </div>
  );
};

export default SketchbookGrid;
