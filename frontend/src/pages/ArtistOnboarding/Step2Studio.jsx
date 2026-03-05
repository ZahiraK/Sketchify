import React, { useState } from "react";

const Step2Studio = ({ formData, setFormData, onNext, onBack }) => {
  const [error, setError] = useState("");
  
  const colorSuggestions = [
    "#6366F1", // Indigo
    "#EC4899", // Pink
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#3B82F6", // Blue
    "#8B5CF6", // Violet
  ];

  const handleNext = () => {
    
    if (!formData.studioName || formData.studioName.trim() === "") {
      setError("Studio name is required");
    } else {
      setError("");
      onNext(); 
    }
  };

  const toggleMedium = (medium) => {
    const current = formData.mediums || [];
    const updated = current.includes(medium)
      ? current.filter((m) => m !== medium)
      : [...current, medium];
    setFormData({ ...formData, mediums: updated });
  };

  const mediumsList = ["Watercolor", "Ink", "Digital", "Oil Paint", "Pencil", "Procreate"];

  return (
    <div className="flex flex-col animate-fadeIn">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#000000] tracking-tight leading-none mb-2">
          Personalize your Studio
        </h2>
        <p className="text-[#94A3B8] text-[13px] font-medium">
          Configure your workspace and global preferences.
        </p>
      </div>

      {/* Studio Name */}
      <div className="flex flex-col gap-1.5 mb-5">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
          Studio Name
        </label>
        <input
          type="text"
          placeholder="e.g. Moonlit Gallery"
          value={formData.studioName}
          onChange={(e) => {
            setFormData({ ...formData, studioName: e.target.value });
            if (error) setError("");
          }}
          className={`border-2 rounded-xl px-4 py-2.5 text-[13px] outline-none transition-all ${error ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1]"}`}
        />
        {error && <span className="text-[10px] text-red-500 font-bold ml-1">{error}</span>}
      </div>

      {/* Brand Color & Suggestions */}
      <div className="flex flex-col gap-1.5 mb-6">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
          Brand Color
        </label>
        <div className="flex items-center gap-3 mb-2">
          {colorSuggestions.map((color) => (
            <button
              key={color}
              onClick={() => setFormData({ ...formData, brandColor: color })}
              className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${formData.brandColor === color ? 'ring-2 ring-offset-2 ring-[#6366F1]' : ''}`}
              style={{ backgroundColor: color }}
            />
          ))}
          <input
            type="color"
            value={formData.brandColor || "#6366F1"}
            onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
            className="w-6 h-6 rounded-md bg-transparent cursor-pointer overflow-hidden border-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5 mb-8">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 mb-2 block uppercase tracking-wide">
          Preferred Tools & Mediums
        </label>
        <div className="flex flex-wrap gap-2">
          {mediumsList.map((medium) => (
            <button
              key={medium}
              onClick={() => toggleMedium(medium)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border-2
                ${formData.mediums?.includes(medium)
                  ? "bg-[#6366F1] text-white border-[#6366F1]"
                  : "bg-white text-[#94A3B8] border-[#F1F5F9] hover:border-[#6366F1]"
                }`}
            >
              {medium}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:brightness-110 transition-all mb-4 cursor-pointer"
      >
        Next Step: Connect Socials
      </button>

      <button
        onClick={onBack}
        className="w-full text-[11px] font-bold text-[#CBD5E1] hover:text-[#94A3B8] transition-colors tracking-widest uppercase cursor-pointer"
      >
        ← Go Back
      </button>
    </div>
  );
};

export default Step2Studio;