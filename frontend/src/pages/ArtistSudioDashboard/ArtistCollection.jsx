import React from "react";
import {
  Image as ImageIcon,
  Plus,
  LayoutGrid,
  Search,
  Archive,
  Upload,
} from "lucide-react";

const ArtistCollection = () => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] font-poppins text-[#1A1A1A]">
      {/* --- DASHBOARD HEADER --- */}
      <header className="bg-white border-b border-[#F1F5F9] py-5 px-10 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-8">
          <h2 className="text-xl font-bold italic tracking-tight cursor-pointer">
            Sketchfiy
          </h2>
          <nav className="hidden md:flex gap-6">
            <button className="text-[13px] font-bold text-[#6366F1] cursor-pointer">
              My Collection
            </button>
            <button className="text-[13px] font-bold text-[#94A3B8] hover:text-[#1A1A1A] transition-colors cursor-pointer">
              Dashboard
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#CBD5E1]"
            />
            <input
              type="text"
              placeholder="Search your sketches..."
              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-full pl-10 pr-4 py-2 text-xs w-64 focus:outline-none focus:border-[#6366F1] transition-all"
            />
          </div>
          <div className="w-9 h-9 bg-[#6366F1] rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:brightness-110 transition-all">
            Z
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="max-w-7xl mx-auto p-10">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              My Collection
            </h1>
            <p className="text-[#94A3B8] text-sm font-medium">
              Digitize, organize, and showcase your artistic journey
            </p>
          </div>

          {/* Buttons View Archive & Import PDF */}
          <div className="flex items-center gap-4">
            <button className="px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-[#6366F1]/20 cursor-pointer hover:brightness-110 transition-all">
              <Archive size={18} strokeWidth={3} />
              View Archive
            </button>

            <button className="bg-[#6366F1] text-white px-6 py-3 rounded-2xl font-bold text-sm flexshadow-lg shadow-[#6366F1]/20 cursor-pointer hover:brightness-110 transition-all">
              <Upload size={18} strokeWidth={3} />
              Import PDF
            </button>
          </div>
        </div>

        {/* --- EMPTY STATE VIEW --- */}
        <div className="bg-white border-2 border-dashed border-[#E2E8F0] rounded-[40px] py-32 flex flex-col items-center justify-center text-center animate-fadeIn">
          <div className="w-24 h-24 bg-[#6366F1] rounded-full flex items-center justify-center mb-6">
            {/* <ImageIcon size={40} className="text-[#CBD5E1]" /> */}
            <Plus size={40} className="text-[#FFFFFF]" />
          </div>
          <h3 className="text-xl font-bold mb-2">Your collection is empty</h3>
          <p className="text-[#94A3B8] text-sm max-w-xs mb-8">
            Bring you physical strokes into the digital realm, start by
            uploading your first bach of pages
          </p>
          {/* <button className="text-[#6366F1] font-bold text-sm flex items-center gap-2 cursor-pointer hover:underline">
            <LayoutGrid size={16} />
            View Sample Collection
          </button> */}

          <button className="bg-[#A1A3FE] p-4 rounded-2xl font-bold text-sm flex items-center gap-2 cursor-pointer">
            Select File
          </button>
        </div>
      </main>
    </div>
  );
};

export default ArtistCollection;
