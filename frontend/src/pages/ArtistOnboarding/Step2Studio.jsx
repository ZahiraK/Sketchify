import React from 'react';

const Step2Studio = ({ formData, setFormData, onNext, onBack }) => {
  const toggleMedium = (medium) => {
    const current = formData.mediums || [];
    const updated = current.includes(medium)
      ? current.filter(m => m !== medium)
      : [...current, medium];
    setFormData({ ...formData, mediums: updated });
  };

  const mediumsList = ['Watercolor', 'Ink', 'Digital', 'Oil Paint', 'Pencil', 'Procreate'];

  return (
    <div className="flex flex-col animate-fadeIn">
      {/* Header Section */}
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
        <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Studio Name</label>
        <input 
          type="text" 
          placeholder="e.g. Moonlit Gallery"
          value={formData.studioName}
          onChange={(e) => setFormData({...formData, studioName: e.target.value})}
          className="border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 text-[13px] focus:outline-none focus:border-[#6366F1] transition-all"
        />
      </div>

      {/* Grid for Licensing & Color */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Default Licensing</label>
          <select className="border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 text-[13px] focus:outline-none focus:border-[#6366F1] appearance-none bg-white">
            <option>Personal Use</option>
            <option>Commercial Use</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#000000] ml-1 uppercase tracking-wide">Brand Color</label>
          <div className="flex items-center gap-2 border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5">
             <div className="w-4 h-4 rounded-md bg-[#6366F1]"></div>
             <input type="text" placeholder="#6366F1" className="text-[13px] outline-none w-full placeholder:text-[#CBD5E1]" />
          </div>
        </div>
      </div>

      {/* Preferred Mediums Tags */}
      <div className="mb-8">
        <label className="text-[12px] font-semibold text-[#000000] ml-1 mb-3 block uppercase tracking-wide">Preferred Tools & Mediums</label>
        <div className="flex flex-wrap gap-2">
          {mediumsList.map(medium => (
            <button
              key={medium}
              onClick={() => toggleMedium(medium)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border-2
                ${formData.mediums?.includes(medium) 
                  ? 'bg-[#6366F1] text-white border-[#6366F1]' 
                  : 'bg-white text-[#94A3B8] border-[#F1F5F9] hover:border-[#6366F1]'}`}
            >
              {medium}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <button 
        onClick={onNext}
        className="w-full bg-[#6366F1] text-white py-3.5 rounded-xl font-bold text-[14px] shadow-lg shadow-[#6366F1]/20 hover:brightness-110 transition-all mb-4 cursor-pointer"
      >
        Next Step: Connect Socials
      </button>

      <button onClick={onBack} className="w-full text-[11px] font-bold text-[#CBD5E1] hover:text-[#94A3B8] transition-colors tracking-widest uppercase cursor-pointer">
        ← Go Back
      </button>
    </div>
  );
};

export default Step2Studio;