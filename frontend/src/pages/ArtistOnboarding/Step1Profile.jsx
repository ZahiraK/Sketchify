import React, { useState, useRef } from "react";
import { Camera, Plus, Loader2, ChevronDown } from "lucide-react";

// ─── Spam Detection ───────────────────────────────────────────────────────────

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];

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

const hasRepeatingChars = (value) =>
  /(.)\1{2,}/.test(value.toLowerCase().replace(/\s/g, ""));

const hasEnoughVowels = (value) => {
  const letters = value.replace(/\s/g, "");
  if (letters.length === 0) return true;
  const vowels = (letters.match(/[aeiouàâäéèêëîïôùûüÿæœ]/gi) || []).length;
  return vowels / letters.length >= 0.2;
};

const hasTwoWords = (value) =>
  value.trim().split(/\s+/).filter(Boolean).length >= 2;

const localSpamCheck = (value, isName = false) => {
  if (hasRepeatingChars(value))
    return "This doesn't look like a real name. Try something like 'Sara Ahmed'";
  if (isKeyboardRun(value))
    return "Looks like keyboard spam — please enter a real name";
  if (!hasEnoughVowels(value))
    return "Name must contain vowels — please enter a real name";
  if (isName && !hasTwoWords(value))
    return "Please enter your first and last name (e.g. 'Sara Ahmed')";
  return null;
};

// ─── Namsor API ───────────────────────────────────────────────────────────────
const NAMSOR_API_KEY = "cf4f99ef233bfdc21b1366346a4b397c"; 

const checkRealNameWithNamsor = async (fullName) => {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || "";
  const lastName = parts.slice(1).join(" ") || "";
  try {
    const response = await fetch(
      `https://v2.namsor.com/NamSorAPIv2/api2/json/gender/${encodeURIComponent(firstName)}/${encodeURIComponent(lastName)}`,
      { headers: { "X-API-KEY": NAMSOR_API_KEY, Accept: "application/json" } }
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data.probabilityCalibrated !== undefined && data.probabilityCalibrated < 0.3) {
      return "This doesn't look like a real person's name";
    }
    return null;
  } catch {
    return null;
  }
};

// ─── Component ────────────────────────────────────────────────────────────────

const Step1Profile = ({ formData, setFormData, onNext }) => {
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState({ displayName: false });
  const fileInputRef = useRef(null);

  // Suggested regions for the datalist
  const regions = [
    "Tanger-Tetouan-Al Hoceima",
    "Casablanca-Settat",
    "Marrakech-Safi",
    "Rabat-Salé-Kénitra",
    "Fès-Meknès",
    "Souss-Massa",
  ];

  const artStyles = [
    "Abstract", "Realism", "Surrealism", "Impressionism",
    "Minimalism", "Pop Art", "Concept Art", "Illustration",
    "Photography", "Mixed Media",
  ];

  const handleBlur = async (e) => {
    const { name, value } = e.target;
    if (name === "displayName") {
      if (!value.trim()) return;
      const spamError = localSpamCheck(value, true);
      if (spamError) {
        setErrors((prev) => ({ ...prev, displayName: spamError }));
        return;
      }
      setChecking((prev) => ({ ...prev, displayName: true }));
      const apiError = await checkRealNameWithNamsor(value);
      setChecking((prev) => ({ ...prev, displayName: false }));
      setErrors((prev) => ({ ...prev, displayName: apiError || null }));
    }
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.displayName?.trim()) {
      newErrors.displayName = "Display name is required";
    } else {
      const spamError = localSpamCheck(formData.displayName, true);
      if (spamError) newErrors.displayName = spamError;
    }
    if (!formData.location?.trim()) newErrors.location = "Please select a region";
    if (!formData.bio || formData.bio.length < 10) newErrors.bio = "Bio must be at least 10 characters";
    if (!formData.style?.trim()) newErrors.style = "Please select an art style";
    if (!newErrors.displayName && errors.displayName) {
      newErrors.displayName = errors.displayName;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error dynamically as the user types
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, profileImage: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  // Shared input border class
  const inputClass = (hasError) =>
    `border-2 rounded-xl px-4 py-2 text-[13px] outline-none transition-all w-full
    ${hasError
      ? "border-red-400"
      : "border-[#E2E8F0] focus:border-[#6366F1] hover:border-[#A1A3FE]"
    }`;

  return (
    <div className="flex flex-col animate-fadeIn">

      <div className="text-center mb-6">
        <h2 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-none mb-2">
          Set up your studio
        </h2>
        <p className="text-[#8895A6] text-[14px] font-semibold">
          Tell the world a bit about yourself.
        </p>
      </div>

      {/* Profile Picture Upload */}
      <div className="flex flex-col items-center mb-6">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
        <div className="relative">
          <div
            onClick={() => fileInputRef.current.click()}
            className="w-20 h-20 bg-white rounded-full border-2 border-dashed border-[#E2E8F0] flex items-center justify-center cursor-pointer hover:border-[#A1A3FE] transition-all group overflow-hidden"
          >
            {preview
              ? <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              : <Camera size={28} className="text-[#9DAABB] group-hover:text-[#6366F1] transition-colors" />
            }
          </div>
          <div className="absolute bottom-0 right-0 bg-[#6366F1] text-white p-1.5 rounded-full border-2 border-white shadow-sm pointer-events-none">
            <Plus size={10} strokeWidth={4} />
          </div>
        </div>
        <div className="mt-2 text-center">
          {/* "Profile Picture" label: #0F172A */}
          <p className="text-[12px] font-bold text-[#9DAABB]">Upload Profile Picture</p>
          {/* Hint text: #8895A6 */}
          <p className="text-[10px] text-[#8895A6]">JPG or PNG (Max 2MB)</p>
        </div>
      </div>

      {/* Display Name + Location */}
      <div className="grid grid-cols-2 gap-4 mb-4">

        {/* Display Name */}
        <div className="flex flex-col gap-1.5">
          {/* Field labels: #0F172A */}
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            Display Name
          </label>
          <div className="relative">
            <input
              type="text"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Sara Ahmed"
              className={inputClass(errors.displayName)}
            />
            {checking.displayName && (
              <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6366F1] animate-spin" />
            )}
          </div>
          {errors.displayName && (
            <span className="text-[10px] text-red-500 font-bold ml-1">{errors.displayName}</span>
          )}
        </div>

        {/* Location */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
            Region
          </label>
          <input
            type="text"
            name="location"
            list="region-suggestions"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Casablanca"
            className={inputClass(errors.location)}
          />
          <datalist id="region-suggestions">
            {regions.map((region) => <option key={region} value={region} />)}
          </datalist>
          {errors.location && (
            <span className="text-[10px] text-red-500 font-bold ml-1">{errors.location}</span>
          )}
        </div>
      </div>

      {/* Primary Art Style */}
      <div className="flex flex-col gap-1.5 mb-4">
        <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
          Primary Art Style
        </label>
        <div className="relative">
          <select
            name="style"
            value={formData.style}
            onChange={handleChange}
            className={`border-2 rounded-xl px-4 py-2 text-[13px] outline-none transition-all bg-white appearance-none w-full
              ${errors.style ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1] hover:border-[#A1A3FE]"}`}
          >
            <option value="" disabled>Select a style...</option>
            {artStyles.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8895A6] pointer-events-none" />
        </div>
        {errors.style && (
          <span className="text-[10px] text-red-500 font-bold ml-1">{errors.style}</span>
        )}
      </div>

      {/* Bio */}
      <div className="flex flex-col gap-1.5 mb-8">
        <label className="text-[12px] font-semibold text-[#0F172A] ml-1 uppercase tracking-wide">
          Bio
        </label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about your artistic journey..."
          className={`border-2 rounded-xl px-4 py-2 text-[13px] h-20 resize-none outline-none transition-all
            ${errors.bio ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1] hover:border-[#A1A3FE]"}`}
        />
        {errors.bio && (
          <span className="text-[10px] text-red-500 font-bold ml-1">{errors.bio}</span>
        )}
      </div>

      <button
        onClick={() => validate() && onNext()}
        disabled={checking.displayName}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:bg-[#A1A3FE] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {checking.displayName ? "Validating..." : "Next Step: Studio Setup"}
      </button>
    </div>
  );
};

export default Step1Profile;
