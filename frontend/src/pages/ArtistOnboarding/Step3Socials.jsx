import React from "react";
import { Instagram, Globe, PenTool } from "lucide-react";

const Step3Socials = ({ formData, setFormData, onComplete, onBack, errors = {} }) => {
  const XIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.25 2.25h6.634l4.717 6.233 5.643-6.233zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      socials: { ...prev.socials, [name]: value },
    }));
  };

  const toggleVisibility = () => {
    setFormData((prev) => ({
      ...prev,
      socials: { ...prev.socials, isPublic: !prev.socials.isPublic },
    }));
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

      <div className="space-y-4 mb-6">
        {/* Instagram */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Instagram
          </label>
          <div className={`flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text ${
            errors.instagram ? 'border-red-500 bg-red-50 focus-within:border-red-600' : 'border-[#E2E8F0] bg-white focus-within:border-[#6366F1]'
          }`}>
            <Instagram size={18} className={`${errors.instagram ? 'text-red-400' : 'text-[#94A3B8] group-focus-within:text-[#6366F1]'} transition-colors`} />
            <div className={`w-[1px] h-4 ${errors.instagram ? 'bg-red-200' : 'bg-[#E2E8F0]'}`}></div>
            <input
              name="instagram"
              type="text"
              value={formData.socials.instagram || ""}
              placeholder="@yourhandle"
              className={`text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text bg-transparent ${errors.instagram ? 'text-red-700' : 'text-dark'}`}
              onChange={handleInputChange}
            />
          </div>
          {errors.instagram && <p className="text-red-500 text-[10px] ml-1 font-bold">{errors.instagram}</p>}
        </div>

        {/* X */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            X (Twitter)
          </label>
          <div className={`flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text ${
            errors.twitter ? 'border-red-500 bg-red-50 focus-within:border-red-600' : 'border-[#E2E8F0] bg-white focus-within:border-[#6366F1]'
          }`}>
            <div className={`${errors.twitter ? 'text-red-400' : 'text-[#94A3B8] group-focus-within:text-[#6366F1]'} transition-colors`}>
              <XIcon />
            </div>
            <div className={`w-[1px] h-4 ${errors.twitter ? 'bg-red-200' : 'bg-[#E2E8F0]'}`}></div>
            <input
              name="twitter"
              type="text"
              value={formData.socials.twitter || ""}
              placeholder="@yourhandle"
              className={`text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text bg-transparent ${errors.twitter ? 'text-red-700' : 'text-dark'}`}
              onChange={handleInputChange}
            />
          </div>
          {errors.twitter && <p className="text-red-500 text-[10px] ml-1 font-bold">{errors.twitter}</p>}
        </div>

        {/* Behance Portfolio */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Behance Portfolio
          </label>
          <div className={`flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text ${
            errors.behance ? 'border-red-500 bg-red-50 focus-within:border-red-600' : 'border-[#E2E8F0] bg-white focus-within:border-[#6366F1]'
          }`}>
            <PenTool size={18} className={`${errors.behance ? 'text-red-400' : 'text-[#94A3B8] group-focus-within:text-[#6366F1]'} transition-colors`} />
            <div className={`w-[1px] h-4 ${errors.behance ? 'bg-red-200' : 'bg-[#E2E8F0]'}`}></div>
            <input
              name="behance"
              type="text"
              value={formData.socials.behance || ""}
              placeholder="behance.net/username"
              className={`text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text bg-transparent ${errors.behance ? 'text-red-700' : 'text-dark'}`}
              onChange={handleInputChange}
            />
          </div>
          {errors.behance && <p className="text-red-500 text-[10px] ml-1 font-bold">{errors.behance}</p>}
        </div>

        {/* Personal Portfolio */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Personal Portfolio Link
          </label>
          <div className={`flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text ${
            errors.portfolio ? 'border-red-500 bg-red-50 focus-within:border-red-600' : 'border-[#E2E8F0] bg-white focus-within:border-[#6366F1]'
          }`}>
            <Globe size={18} className={`${errors.portfolio ? 'text-red-400' : 'text-[#94A3B8] group-focus-within:text-[#6366F1]'} transition-colors`} />
            <div className={`w-[1px] h-4 ${errors.portfolio ? 'bg-red-200' : 'bg-[#E2E8F0]'}`}></div>
            <input
              name="portfolio"
              type="text"
              value={formData.socials.portfolio || ""}
              placeholder="https://yourwebsite.com"
              className={`text-[13px] outline-none w-full placeholder:text-[#CBD5E1] cursor-text bg-transparent ${errors.portfolio ? 'text-red-700' : 'text-dark'}`}
              onChange={handleInputChange}
            />
          </div>
          {errors.portfolio && <p className="text-red-500 text-[10px] ml-1 font-bold">{errors.portfolio}</p>}
        </div>
      </div>

      {/* --- PUBLIC VISIBILITY TOGGLE --- */}
      <div className="flex items-center justify-between p-4 border border-[#6366F1]/10 rounded-xl mb-6">
        <div>
          <h4 className="text-[13px] font-bold text-[#000000]">Public Visibility</h4>
          <p className="text-[11px] text-[#94A3B8] font-medium mt-0.5">Show social links on your public studio profile</p>
        </div>
        
        {/* Toggle Switch */}
        <button
          type="button"
          onClick={toggleVisibility}
          className={`w-11 h-6 rounded-full flex items-center transition-colors p-1 cursor-pointer ${
            formData.socials.isPublic ? 'bg-[#6366F1]' : 'bg-[#CBD5E1]'
          }`}
        >
          <div 
            className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out ${
              formData.socials.isPublic ? 'translate-x-5' : 'translate-x-0'
            }`} 
          />
        </button>
      </div>

      {/* Complete Action */}
      <button
        onClick={onComplete}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold cursor-pointer hover:brightness-110 shadow-lg shadow-[#6366F1]/20 transition-all"
      >
        Complete Studio Setup
      </button>

      <button
        onClick={onBack}
        className="w-full text-[11px] font-bold text-[#CBD5E1] cursor-pointer hover:text-[#94A3B8] transition-colors tracking-widest uppercase mt-4"
      >
        Back to previous Step
      </button>
    </div>
  );
};

export default Step3Socials;