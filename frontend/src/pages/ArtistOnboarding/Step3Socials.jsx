import React from "react";
import { Instagram, Globe, PenTool } from "lucide-react";
import toast from "react-hot-toast";

const Step3Socials = ({ formData, setFormData, onBack }) => {
  const XIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.25 2.25h6.634l4.717 6.233 5.643-6.233zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      socials: { ...formData.socials, [name]: value },
    });
  };

  return (
    <div className="flex flex-col animate-fadeIn">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#000000] tracking-tight leading-none mb-2">
          Connect with Audience
        </h2>
        <p className="text-[#94A3B8] text-[13px] font-medium">
          Link your creative presence to help collectors.
        </p>
      </div>

      <div className="space-y-4 mb-8">
        {/* Instagram */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Instagram
          </label>
          <div className="flex items-center gap-3 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 focus-within:border-[#6366F1] transition-all bg-white group cursor-text">
            <Instagram
              size={18}
              className="text-[#94A3B8] group-focus-within:text-[#6366F1] transition-colors"
            />
            <div className="w-[1px] h-4 bg-[#E2E8F0]"></div>
            <input
              name="instagram"
              type="text"
              placeholder="@yourhandle"
              className="text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text"
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* X */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            X (Twitter)
          </label>
          <div className="flex items-center gap-3 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 focus-within:border-[#6366F1] transition-all bg-white group cursor-text">
            <div className="text-[#94A3B8] group-focus-within:text-[#6366F1] transition-colors">
              <XIcon />
            </div>
            <div className="w-[1px] h-4 bg-[#E2E8F0]"></div>
            <input
              name="twitter"
              type="text"
              placeholder="@yourhandle"
              className="text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text"
            />
          </div>
        </div>

        {/* Behance Portfolio */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Behance Portfolio
          </label>
          <div className="flex items-center gap-3 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 focus-within:border-[#6366F1] transition-all bg-white group cursor-text">
            <PenTool
              size={18}
              className="text-[#94A3B8] group-focus-within:text-[#6366F1] transition-colors"
            />
            <div className="w-[1px] h-4 bg-[#E2E8F0]"></div>
            <input
              name="behance"
              type="text"
              placeholder="behance.net/username"
              className="text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text"
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* Personal Portfolio */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Personal Portfolio Link
          </label>
          <div className="flex items-center gap-3 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 focus-within:border-[#6366F1] transition-all bg-white group cursor-text">
            <Globe
              size={18}
              className="text-[#94A3B8] group-focus-within:text-[#6366F1] transition-colors"
            />
            <div className="w-[1px] h-4 bg-[#E2E8F0]"></div>
            <input
              name="portfolio"
              type="text"
              placeholder="https://yourwebsite.com"
              className="text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text"
              onChange={handleInputChange}
            />
          </div>
        </div>
      </div>

      {/* Complete Action */}
      <button
        onClick={() => toast.success("Studio Setup Complete!")}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 cursor-pointer hover:brightness-110 active:scale-[0.98] transition-all mb-4"
      >
        Complete Studio Setup
      </button>

      <button
        onClick={onBack}
        className="w-full text-[11px] font-bold text-[#CBD5E1] cursor-pointer hover:text-[#94A3B8] transition-colors tracking-widest uppercase"
      >
        Back to previous Step
      </button>
    </div>
  );
};

export default Step3Socials;
