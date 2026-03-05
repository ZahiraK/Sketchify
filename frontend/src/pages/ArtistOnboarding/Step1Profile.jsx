import React, { useState, useRef } from "react";
import { Camera, Plus } from "lucide-react"; 

const Step1Profile = ({ formData, setFormData, onNext }) => {
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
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

  const validate = () => {
    let newErrors = {};
    if (!formData.displayName?.trim())
      newErrors.displayName = "Display name is required";
    if (!formData.location?.trim())
      newErrors.location = "Please select a region";
    if (!formData.bio || formData.bio.length < 10)
      newErrors.bio = "Bio must be at least 10 characters";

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
      setFormData({ ...formData, profileImage: file }); // Store actual file for Laravel
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
    }
  };

  return (
    <div className="flex flex-col animate-fadeIn">
      {/* 1. Subheading Style */}
      <div className="text-center mb-6">
        <h2 className="text-[28px] font-bold text-[#000000] tracking-tight leading-none mb-2">
          Set up your studio
        </h2>
        <p className="text-[#94A3B8] text-[14px] font-medium">
          Tell the world a bit about yourself.
        </p>
      </div>

      {/* Profile Picture Upload */}
      <div className="flex flex-col items-center mb-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <div className="relative">
          <div
            onClick={() => fileInputRef.current.click()}
            className="w-20 h-20 bg-white rounded-full border-2 border-dashed border-[#E2E8F0] flex items-center justify-center cursor-pointer hover:border-[#6366F1] transition-all group overflow-hidden"
          >
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera
                size={28}
                className="text-[#CBD5E1] group-hover:text-[#6366F1] transition-colors"
              />
            )}
          </div>
          <div className="absolute bottom-0 right-0 bg-[#6366F1] text-white p-1.5 rounded-full border-2 border-white shadow-sm pointer-events-none">
            <Plus size={10} strokeWidth={4} />
          </div>
        </div>
        <div className="mt-2 text-center">
          <p className="text-[12px] font-bold text-[#000000]">
            Profile Picture
          </p>
          <p className="text-[10px] text-[#94A3B8]">JPG or PNG (Max 2MB)</p>
        </div>
      </div>

      {/* 3. Input Grid - Semi-Bold Labels */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Display Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Display Name
          </label>
          <input
            type="text"
            name="displayName"
            value={formData.displayName}
            onChange={handleChange}
            placeholder="Elena Rivers"
            className={`border-2 rounded-xl px-4 py-2 text-[13px] outline-none transition-all ${errors.displayName ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1]"}`}
          />
          {errors.displayName && (
            <span className="text-[10px] text-red-500 font-bold ml-1">
              {errors.displayName}
            </span>
          )}
        </div>

        {/* Location with Suggestions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
            Region
          </label>
          <input
            type="text"
            name="location"
            list="region-suggestions"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Casablanca"
            className={`border-2 rounded-xl px-4 py-2 text-[13px] outline-none transition-all ${errors.location ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1]"}`}
          />
          <datalist id="region-suggestions">
            {regions.map((region) => (
              <option key={region} value={region} />
            ))}
          </datalist>
          {errors.location && (
            <span className="text-[10px] text-red-500 font-bold ml-1">
              {errors.location}
            </span>
          )}
        </div>
      </div>

      {/* Bio */}
      <div className="flex flex-col gap-1.5 mb-8">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">
          Bio
        </label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about your artistic journey..."
          className={`border-2 rounded-xl px-4 py-2 text-[13px] h-20 resize-none outline-none transition-all ${errors.bio ? "border-red-400" : "border-[#E2E8F0] focus:border-[#6366F1]"}`}
        />
        {errors.bio && (
          <span className="text-[10px] text-red-500 font-bold ml-1">
            {errors.bio}
          </span>
        )}
      </div>

      <button
        onClick={() => validate() && onNext()}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:brightness-110 transition-all cursor-pointer"
      >
        Next Step: Studio Setup
      </button>
    </div>
  );
};

export default Step1Profile;
