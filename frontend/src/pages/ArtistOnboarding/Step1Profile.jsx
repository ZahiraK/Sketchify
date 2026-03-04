import React from 'react';
import { Camera, Plus } from 'lucide-react';

const Step1Profile = ({ formData, setFormData, onNext }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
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

      {/* Profile Picture */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-20 h-20 bg-white rounded-full border-2 border-dashed border-[#E2E8F0] flex items-center justify-center cursor-pointer hover:border-[#6366F1] transition-all group">
          <Camera size={28} className="text-[#CBD5E1] group-hover:text-[#6366F1] transition-colors" />
          <div className="absolute bottom-0 right-0 bg-[#6366F1] text-white p-1 rounded-full border-2 border-white shadow-sm">
            <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          </div>
        </div>
        <div className="mt-2 text-center">
          <p className="text-[12px] font-bold text-[#000000]">Profile Picture</p>
          <p className="text-[10px] text-[#94A3B8] tracking-tight">JPG or PNG (Max 2MB)</p>
        </div>
      </div>

      {/* 3. Input Grid - Semi-Bold Labels */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Display Name</label>
          <input 
            type="text" name="displayName" value={formData.displayName} onChange={handleChange}
            placeholder="Elena Rivers"
            className="border-2 border-[#E2E8F0] rounded-xl px-4 py-2 text-[13px] focus:outline-none focus:border-[#6366F1] transition-all placeholder:text-[#CBD5E1]"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Location</label>
          <input 
            type="text" name="location" value={formData.location} onChange={handleChange}
            placeholder="Morocco, Tanger"
            className="border-2 border-[#E2E8F0] rounded-xl px-4 py-2 text-[13px] focus:outline-none focus:border-[#6366F1] transition-all placeholder:text-[#CBD5E1]"
          />
        </div>
      </div>

      {/* 4. Bio - Efficient Space */}
      <div className="flex flex-col gap-1.5 mb-8">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Bio</label>
        <textarea 
          name="bio" value={formData.bio} onChange={handleChange}
          placeholder="Tell us about your artistic journey..."
          className="border-2 border-[#E2E8F0] rounded-xl px-4 py-2 text-[13px] h-20 resize-none focus:outline-none focus:border-[#6366F1] transition-all"
        />
      </div>

      {/* Actions */}
      <button 
        onClick={onNext}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:brightness-110 transition-all cursor-pointer"
      >
        Next Step: Studio Setup
      </button>
      
      <button className="text-[11px] font-bold text-[#CBD5E1] mt-3 hover:text-[#94A3B8] transition-colors tracking-widest uppercase cursor-pointer">
        Skip for now
      </button>
    </div>
  );
};

export default Step1Profile;