import React, { useState } from "react";
import { Instagram, Globe, PenTool } from "lucide-react";

// ─── Format Validators ────────────────────────────────────────────────────────
// All fields are optional — only validate format if the user actually typed something

const validateSocialFormat = (name, value) => {
  if (!value || value.trim() === "") return null;

  if (name === "instagram" || name === "twitter") {
    const handle = value.trim().replace(/^@/, ""); // strip @ if present

    // Format check
    if (!/^[\w.]{1,50}$/.test(handle))
      return "Enter a valid handle (e.g. @yourname)";

    // Spam check — repeating chars like "hhhhhhh", "aaaaa"
    if (/(.)\1{3,}/.test(handle)) return "This doesn't look like a real handle";

    // Keyboard run check — "asdfgh", "qwerty"
    const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    for (const row of rows) {
      for (let i = 0; i <= row.length - 4; i++) {
        const run = row.slice(i, i + 4);
        if (handle.toLowerCase().includes(run))
          return "This doesn't look like a real handle";
      }
    }

    // Vowel check — "bcdfgh", "xyzxyz" — real handles usually have vowels
    const letters = handle.replace(/[^a-z]/gi, "");
    if (letters.length >= 5) {
      const vowels = (letters.match(/[aeiou]/gi) || []).length;
      if (vowels / letters.length < 0.15)
        return "This doesn't look like a real handle";
    }
  }

  if (name === "behance" || name === "portfolio") {
    try {
      new URL(value.trim());
      return null;
    } catch {
      return "Enter a valid URL (e.g. https://yoursite.com)";
    }
  }

  return null;
};

// ─── Component ────────────────────────────────────────────────────────────────

const Step3Socials = ({
  formData,
  setFormData,
  onComplete,
  onBack,
  errors = {},
}) => {
  // formatErrors: local client-side format validation (on blur + on submit)
  const [formatErrors, setFormatErrors] = useState({});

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
    // Clear format error as user retypes
    if (formatErrors[name]) {
      setFormatErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Validate format on blur — only if field has a value
  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateSocialFormat(name, value);
    setFormatErrors((prev) => ({ ...prev, [name]: error }));
  };

  // Block submit if any format errors exist
  const handleComplete = () => {
    const socials = formData.socials;
    const newErrors = {};
    ["instagram", "twitter", "behance", "portfolio"].forEach((field) => {
      const err = validateSocialFormat(field, socials[field]);
      if (err) newErrors[field] = err;
    });
    if (Object.keys(newErrors).length > 0) {
      setFormatErrors(newErrors);
      return;
    }
    onComplete();
  };

  const toggleVisibility = () => {
    setFormData((prev) => ({
      ...prev,
      socials: { ...prev.socials, isPublic: !prev.socials.isPublic },
    }));
  };

  // Merge parent errors (from Laravel) + local format errors
  // Local format errors take priority for display
  const getError = (field) => formatErrors[field] || errors[field] || null;

  // ── Shared style helpers ──────────────────────────────────────────────────
  const wrapperClass = (field) =>
    `flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text
    ${
      getError(field)
        ? "border-red-500 bg-red-50 focus-within:border-red-600"
        : "border-[#E2E8F0] bg-white hover:border-[#A1A3FE] focus-within:border-[#6366F1]"
    }`;

  const iconClass = (field) =>
    `${getError(field) ? "text-red-400" : "text-[#9DAABB] group-focus-within:text-[#6366F1]"} transition-colors`;

  const dividerClass = (field) =>
    `w-[1px] h-4 ${getError(field) ? "bg-red-200" : "bg-[#E2E8F0]"}`;

  const inputClass = (field) =>
    `text-[13px] outline-none w-full placeholder:text-[#9DAABB] cursor-text bg-transparent
    ${getError(field) ? "text-red-700" : "text-[#0F172A]"}`;

  return (
    <div className="flex flex-col animate-fadeIn">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight leading-none mb-2">
          Connect with Audience
        </h2>
        <p className="text-[#8895A6] text-[13px] font-semibold">
          Link your creative presence to help collectors find you.
        </p>
        <p className="text-[11px] text-[#8895A6] mt-1">
          All fields are optional — but must be valid if filled in.
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {/* Instagram */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            Instagram
          </label>
          <div className={wrapperClass("instagram")}>
            <Instagram size={18} className={iconClass("instagram")} />
            <div className={dividerClass("instagram")}></div>
            <input
              name="instagram"
              type="text"
              value={formData.socials.instagram || ""}
              placeholder="@yourhandle"
              className={inputClass("instagram")}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
          </div>
          {/* Error shown below input */}
          {getError("instagram") && (
            <p className="text-red-500 text-[10px] ml-1 font-bold">
              {getError("instagram")}
            </p>
          )}
        </div>

        {/* X / Twitter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            X / Twitter{" "}
          </label>
          <div className={wrapperClass("twitter")}>
            <div className={iconClass("twitter")}>
              <XIcon />
            </div>
            <div className={dividerClass("twitter")}></div>
            <input
              name="twitter"
              type="text"
              value={formData.socials.twitter || ""}
              placeholder="@yourhandle"
              className={inputClass("twitter")}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
          </div>
          {getError("twitter") && (
            <p className="text-red-500 text-[10px] ml-1 font-bold">
              {getError("twitter")}
            </p>
          )}
        </div>

        {/* Behance */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            Behance Portfolio{" "}
          </label>
          <div className={wrapperClass("behance")}>
            <PenTool size={18} className={iconClass("behance")} />
            <div className={dividerClass("behance")}></div>
            <input
              name="behance"
              type="text"
              value={formData.socials.behance || ""}
              placeholder="https://behance.net/username"
              className={inputClass("behance")}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
          </div>
          {getError("behance") && (
            <p className="text-red-500 text-[10px] ml-1 font-bold">
              {getError("behance")}
            </p>
          )}
        </div>

        {/* Personal Portfolio */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            Personal Portfolio{" "}
          </label>
          <div className={wrapperClass("portfolio")}>
            <Globe size={18} className={iconClass("portfolio")} />
            <div className={dividerClass("portfolio")}></div>
            <input
              name="portfolio"
              type="text"
              value={formData.socials.portfolio || ""}
              placeholder="https://yourwebsite.com"
              className={inputClass("portfolio")}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
          </div>
          {getError("portfolio") && (
            <p className="text-red-500 text-[10px] ml-1 font-bold">
              {getError("portfolio")}
            </p>
          )}
        </div>
      </div>

      {/* Public Visibility Toggle */}
      <div className="flex items-center justify-between p-4 border border-[#6366F1]/10 rounded-xl mb-6">
        <div>
          <h4 className="text-[13px] font-bold text-[#0F172A]">
            Public Visibility
          </h4>
          <p className="text-[11px] text-[#8895A6] font-semibold mt-0.5">
            Show social links on your public studio profile
          </p>
        </div>

        {/* Toggle Switch */}
        <button
          type="button"
          onClick={toggleVisibility}
          className={`w-11 h-6 rounded-full flex items-center transition-colors p-1 cursor-pointer ${
            formData.socials.isPublic ? "bg-[#6366F1]" : "bg-[#9DAABB]"
          }`}
        >
          <div
            className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out ${
              formData.socials.isPublic ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Complete — blocked if format errors exist */}
      <button
        onClick={handleComplete}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold cursor-pointer hover:bg-[#A1A3FE] shadow-lg shadow-[#6366F1]/20 transition-all"
      >
        Complete Studio Setup
      </button>

      <button
        onClick={onBack}
        className="w-full text-[11px] font-bold text-[#8895A6] cursor-pointer hover:text-[#6366F1] transition-colors tracking-widest uppercase mt-4"
      >
        Back to previous Step
      </button>
    </div>
  );
};

export default Step3Socials;
