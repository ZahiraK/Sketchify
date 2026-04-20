import React, { useState } from "react";

// ─── Spam Detection ───────────────────────────────────────────────────────────

const KEYBOARD_ROWS = [
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
  "1234567890",
];

const isKeyboardRun = (value) => {
  const lower = value.toLowerCase().replace(/\s/g, "");
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i <= row.length - 4; i++) {
      const forward = row.slice(i, i + 4);
      const backward = forward.split("").reverse().join("");
      if (lower.includes(forward) || lower.includes(backward)) return true;
    }
  }
  return false;
};

const hasRepeatingChars = (value) => {
  return /(.)\1{2,}/.test(value.toLowerCase().replace(/\s/g, ""));
};

const hasEnoughVowels = (value) => {
  const letters = value.replace(/\s/g, "");
  if (letters.length === 0) return true;
  const vowels = (letters.match(/[aeiouàâäéèêëîïôùûüÿæœ]/gi) || []).length;
  return vowels / letters.length >= 0.2;
};

const studioSpamCheck = (value) => {
  if (hasRepeatingChars(value))
    return "Studio name looks like spam — please enter a real name";
  if (isKeyboardRun(value))
    return "Studio name looks like keyboard spam — please enter something real";
  if (!hasEnoughVowels(value))
    return "Studio name must contain vowels — please enter a real name";
  return null;
};

// ─── Component ────────────────────────────────────────────────────────────────

const Step2Studio = ({ formData, setFormData, onNext, onBack }) => {
  const [error, setError] = useState("");
  const [customMedium, setCustomMedium] = useState("");

  const colorSuggestions = [
    "#6366F1",
    "#EC4899",
    "#10B981",
    "#F59E0B",
    "#3B82F6",
    "#8B5CF6",
  ];

  const handleStudioBlur = () => {
    const value = formData.studioName || "";
    if (!value.trim()) return;
    const spamError = studioSpamCheck(value);
    if (spamError) setError(spamError);
  };

  const handleNext = () => {
    const value = formData.studioName || "";
    if (!value.trim()) {
      setError("Studio name is required");
      return;
    }
    const spamError = studioSpamCheck(value);
    if (spamError) {
      setError(spamError);
      return;
    }
    setError("");
    onNext();
  };

  const toggleMedium = (medium) => {
    const current = formData.mediums || [];
    const updated = current.includes(medium)
      ? current.filter((m) => m !== medium)
      : [...current, medium];
    setFormData({ ...formData, mediums: updated });
  };

  const handleCustomMediumKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const val = customMedium.trim();
      if (val) {
        const current = formData.mediums || [];
        if (!current.includes(val)) {
          setFormData({ ...formData, mediums: [...current, val] });
        }
        setCustomMedium("");
      }
    }
  };

  const predefinedMediums = [
    "Watercolor", "Ink", "Digital", "Oil Paint", "Pencil", 
    "Procreate", "Acrylic", "Charcoal", "Pastel", "Photography",
    "Gouache", "Marker", "Vector"
  ];
  const allMediums = Array.from(new Set([...predefinedMediums, ...(formData.mediums || [])]));

  return (
    <div className="flex flex-col animate-fadeIn">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#000000] tracking-tight leading-none mb-2">
          Personalize your Studio
        </h2>
        <p className="text-[#8895A6] text-[13px] font-semibold">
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
          onBlur={handleStudioBlur}
          className={`border-2 rounded-xl px-4 py-2.5 text-[13px] outline-none transition-all
            ${error ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1] hover:border-[#A1A3FE]"}`}
        />
        {error && <span className="text-[10px] text-red-500 font-bold ml-1">{error}</span>}
      </div>

      {/* Brand Color */}
      <div className="flex flex-col gap-1.5 mb-6">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
          Brand Color
        </label>
        <div className="flex items-center gap-3 mb-2">
          {colorSuggestions.map((color) => (
            <button
              key={color}
              onClick={() => setFormData({ ...formData, brandColor: color })}
              className={`w-6 h-6 rounded-full transition-transform hover:scale-110
                ${formData.brandColor === color ? "ring-2 ring-offset-2 ring-[#6366F1]" : ""}`}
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

      {/* Preferred Tools & Mediums */}
      <div className="flex flex-col gap-1.5 mb-8">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 mb-2 block uppercase tracking-wide">
          Preferred Tools & Mediums
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {allMediums.map((medium) => (
            <button
              key={medium}
              onClick={() => toggleMedium(medium)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border-2
                ${formData.mediums?.includes(medium)
                  ? "bg-[#6366F1] text-white border-[#6366F1]"
                  : "bg-white text-[#3D3D3D] border-[#E2E8F0] hover:border-[#A1A3FE]"
                }`}
            >
              {medium}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Type a custom tool & press Enter..."
          value={customMedium}
          onChange={(e) => setCustomMedium(e.target.value)}
          onKeyDown={handleCustomMediumKeyDown}
          className="border-2 rounded-xl px-4 py-2.5 text-[13px] outline-none transition-all border-[#E2E8F0] focus:border-[#6366F1] hover:border-[#A1A3FE]"
        />
        <p className="text-[10px] text-[#8895A6] ml-1 mt-1">
          Select from the list or type your own above.
        </p>
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:bg-[#A1A3FE] transition-all mb-4 cursor-pointer"
      >
        Next Step: Connect Socials
      </button>

      <button
        onClick={onBack}
        className="w-full text-[11px] font-bold text-[#8895A6] hover:text-[#6366F1] transition-colors tracking-widest uppercase cursor-pointer"
      >
        ← Go Back
      </button>
    </div>
  );
};

export default Step2Studio;
