import React from "react";
import { Plus } from "lucide-react";

const EmptyCollection = ({ onAdd }) => (
  <div className="col-span-full flex items-center justify-center py-20">
    <div
      onClick={onAdd}
      className="flex flex-col items-center gap-4 border-2 border-dashed border-gray-300 rounded-2xl px-16 py-14 cursor-pointer hover:border-[#6366F1] hover:bg-[#6366F1]/5 transition-all group"
    >
      <div className="w-14 h-14 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg shadow-[#6366F1]/20 group-hover:scale-110 transition-transform">
        <Plus size={24} className="text-white" strokeWidth={2.5} />
      </div>
      <div className="text-center">
        <p className="font-bold text-[#0F172A] text-[15px] mb-1">
          Your sketchbook is empty
        </p>
        <p className="text-[#8895A6] text-[13px] leading-relaxed">
          Bring your physical strokes into the digital realm
          <br />
          Start by uploading your first batch of pages
        </p>
      </div>
      <button className="mt-1 px-5 py-2 bg-gray-100 hover:bg-gray-200 text-[#0F172A] text-[13px] font-semibold rounded-lg transition-colors">
        Select File
      </button>
    </div>
  </div>
);

export default EmptyCollection;