import React, { useState } from 'react';
import { X, Type, AlignLeft, Tag, Globe, Lock, Save, Loader2, MessageCircle, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';

const CATEGORIES = [
  { id: 'personal',     label: 'Personal' },
  { id: 'professional', label: 'Professional' },
  { id: 'completed',    label: 'Completed' },
];

const VISIBILITY_OPTIONS = [
  { id: 'public', label: 'Public', icon: Globe },
  { id: 'private', label: 'Private', icon: Lock },
];

const COMMON_TAGS = [
  'Watercolor', 'Ink', 'Pencil', 'Charcoal', 'Digital', 'Mixed Media', 
  'Sketch', 'Line Art', 'Portrait', 'Landscape', 'Concept Art', 
  'Gouache', 'Acrylic', 'Oil', 'Pen'
];

const EditSketchbookModal = ({ sketchbook, brand = '#6366F1', onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    title: sketchbook.title || '',
    description: sketchbook.description || '',
    category: sketchbook.category || null,
    technique_tags: sketchbook.technique_tags || [],
    visibility: sketchbook.visibility || 'public',
    is_for_sale: sketchbook.is_for_sale ?? false,
    price: sketchbook.price || '',
    allowComments: sketchbook.allowComments ?? true,
  });
  
  const [tagInput, setTagInput] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [isMonetized, setIsMonetized] = useState(data.is_for_sale ?? false);

  const handleChange = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleMonetizationToggle = () => {
    setData((prev) => ({
      ...prev,
      is_for_sale: !isMonetized,
      price: !isMonetized ? prev.price : '', // clear price if disabling
    }));
    setIsMonetized(!isMonetized);
  };

  const toggleComments = () => {
    setData((prev) => ({ ...prev, allowComments: !prev.allowComments }));
  };

  // Tags logic
  const addTag = (raw) => {
    const tag = raw.trim();
    if (tag.length < 2) return;
    if (data.technique_tags.includes(tag)) return;
    if (data.technique_tags.length >= 10) return;
    setData((prev) => ({ ...prev, technique_tags: [...prev.technique_tags, tag] }));
    setTagInput('');
    setShowTagSuggestions(false);
  };

  const removeTag = (tag) =>
    setData((prev) => ({
      ...prev,
      technique_tags: prev.technique_tags.filter((t) => t !== tag),
    }));

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
    if (e.key === 'Backspace' && !tagInput && data.technique_tags.length > 0) {
      removeTag(data.technique_tags[data.technique_tags.length - 1]);
    }
  };

  const availableSuggestions = COMMON_TAGS.filter(t => 
    !data.technique_tags.includes(t) && 
    t.toLowerCase().includes(tagInput.toLowerCase())
  );

  const handleSave = async () => {
    if (data.title.trim().length < 3) {
      toast.error('Title must be at least 3 characters');
      document.getElementById('edit-sketchbook-title')?.focus();
      return;
    }
    if (data.description.trim() && data.description.trim().length < 10) {
      toast.error('Description must be at least 10 characters');
      return;
    }
    
    setLoading(true);
    try {
      const res = await axiosInstance.put(`/artist/sketchbooks/${sketchbook.id}`, data);
      toast.success('Sketchbook updated successfully');
      onSuccess(res.data.sketchbook);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update sketchbook');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col md:max-h-[85vh] max-h-screen overflow-hidden animate-slideUp"
      >
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-[18px] font-bold text-[#0F172A]">Edit Sketchbook</h2>
            <p className="text-[12px] font-medium text-[#8895A6] mt-0.5">Update details for "{sketchbook.title}"</p>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#FAFAFA]">
          
          {/* Title Box */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2">
            <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">
              Sketchbook Title <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3 border-2 border-transparent bg-gray-50 focus-within:bg-white focus-within:border-indigo-100 rounded-lg px-4 py-2.5 transition-all">
                <Type size={16} className="text-[#8895A6]" />
                <input
                  id="edit-sketchbook-title"
                  type="text"
                  name="title"
                  value={data.title}
                  onChange={handleChange}
                  placeholder="Enter a title"
                  className="w-full bg-transparent outline-none text-[#0F172A] text-[14px] font-medium"
                />
            </div>
          </div>

          {/* Description Box */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2">
             <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide flex justify-between">
                <span>Description</span>
                <span className="text-gray-400 font-medium normal-case">Optional</span>
             </label>
             <div className="flex items-start gap-3 border-2 border-transparent bg-gray-50 focus-within:bg-white focus-within:border-indigo-100 rounded-lg px-4 py-3 transition-all">
                <AlignLeft size={16} className="text-[#8895A6] mt-0.5 shrink-0" />
                <textarea
                  name="description"
                  value={data.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="What inspired this collection?"
                  className="w-full bg-transparent outline-none text-[#0F172A] text-[14px] font-medium resize-none placeholder:text-gray-400"
                />
             </div>
          </div>

          {/* Classification (Tags & Category) */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category */}
              <div className="space-y-3">
                  <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Category</label>
                  <div className="flex flex-col gap-2">
                    {CATEGORIES.map(cat => (
                        <button 
                          key={cat.id} 
                          onClick={() => setData(prev => ({ ...prev, category: prev.category === cat.id ? null : cat.id }))}
                          className={`px-3 py-2 text-left rounded-lg text-[13px] font-semibold border-2 transition-colors flex items-center gap-2 ${data.category === cat.id ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-transparent border-gray-100 text-gray-600 hover:border-gray-200'}`}
                        >
                            <div className={`w-3 h-3 rounded-full border-2 ${data.category === cat.id ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'}`} />
                            {cat.label}
                        </button>
                    ))}
                  </div>
              </div>

              {/* Tags */}
              <div className="space-y-3">
                  <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Tags</label>
                  <div className="border hover:border-gray-300 transition-colors border-gray-200 rounded-lg p-2 bg-white flex flex-wrap gap-2 min-h-[100px] content-start">
                     {data.technique_tags.map(tag => (
                         <span key={tag} className="flex items-center gap-1.5 pl-2.5 pr-2 py-1 text-[11px] font-bold bg-gray-100 text-gray-700 rounded-md">
                            {tag}
                            <button onClick={() => removeTag(tag)} className="text-gray-400 hover:text-red-500"><X size={12}/></button>
                         </span>
                     ))}
                     {data.technique_tags.length < 10 && (
                         <div className="flex-1 relative min-w-[80px]">
                           <input
                             type="text"
                             className="w-full bg-transparent text-[13px] outline-none p-1 font-medium text-gray-700 placeholder:text-gray-300"
                             placeholder="Type and press enter..."
                             value={tagInput}
                             onChange={(e) => {
                               setTagInput(e.target.value);
                               setShowTagSuggestions(true);
                             }}
                             onKeyDown={handleTagKeyDown}
                             onFocus={() => setShowTagSuggestions(true)}
                             onBlur={() => {
                               setTimeout(() => addTag(tagInput), 200);
                             }}
                           />
                           
                           {/* Autocomplete Dropdown */}
                           {showTagSuggestions && tagInput && availableSuggestions.length > 0 && (
                             <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto overflow-x-hidden">
                               {availableSuggestions.map(tag => (
                                 <button
                                   key={tag}
                                   type="button"
                                   onMouseDown={(e) => {
                                      e.preventDefault();
                                      addTag(tag);
                                   }}
                                   className="w-full text-left px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:bg-gray-50 transition-colors"
                                 >
                                   {tag}
                                 </button>
                               ))}
                             </div>
                           )}
                         </div>
                     )}
                  </div>
              </div>
          </div>

          {/* Visibility */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Visibility</label>
              <div className="flex gap-4">
                  {VISIBILITY_OPTIONS.map(opt => {
                      const Icon = opt.icon;
                      const isSelected = data.visibility === opt.id;
                      return (
                          <button
                            key={opt.id}
                            onClick={() => setData(prev => ({ ...prev, visibility: opt.id }))}
                            className={`flex-1 flex flex-col items-center gap-2 py-4 border-2 rounded-xl transition-all ${isSelected ? 'border-indigo-500 bg-indigo-50/30' : 'border-gray-100 bg-transparent hover:border-gray-200 text-gray-500'}`}
                          >
                             <Icon size={20} className={isSelected ? 'text-indigo-600' : ''} />
                             <span className={`text-[13px] font-bold ${isSelected ? 'text-indigo-900' : ''}`}>{opt.label}</span>
                          </button>
                      )
                  })}
              </div>
          </div>

          {/* ── Monetization & Comments (Only if not private) ──────────────── */}
          {data.visibility !== 'private' && (
            <div className="space-y-6">
              {/* Monetization */}
              <div className="flex flex-col gap-4">
                <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">
                  Marketplace &amp; Sales
                </label>
                <div className={`border-2 rounded-xl transition-all overflow-hidden ${isMonetized ? 'border-gray-200 bg-white shadow-sm' : 'border-gray-200 bg-transparent'}`}>
                  <div className="flex items-center justify-between p-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isMonetized ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-[#8895A6]'}`}>
                        <Tag size={16} />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#0F172A]">Sell this Sketchbook</h4>
                        <p className="text-[11px] font-medium text-[#8895A6]">Allow collectors to purchase full PDF access.</p>
                      </div>
                    </div>
                    <button type="button" onClick={handleMonetizationToggle} className={`w-11 h-6 rounded-full flex items-center transition-colors p-1 cursor-pointer ${isMonetized ? 'bg-green-500' : 'bg-gray-300'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out ${isMonetized ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {isMonetized && (
                    <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                      <label className="block text-[11px] font-bold text-[#8895A6] mb-2 uppercase tracking-wide">Set Your Price</label>
                      <div className="relative w-1/2">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8895A6]"><DollarSign size={16} /></div>
                        <input type="number" min="0" step="0.01" name="price" value={data.price} onChange={handleChange} placeholder="0.00" className="w-full pl-10 pr-16 py-3 rounded-lg border border-gray-200 text-[#0F172A] font-bold text-[14px] outline-none focus:border-green-500 transition-colors bg-white"/>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8895A6] text-[12px] font-bold">MAD</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments */}
              <div>
                <div className="flex items-center justify-between p-5 border-2 border-gray-200 rounded-xl bg-transparent">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${data.allowComments ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-[#8895A6]'}`}>
                      <MessageCircle size={16} />
                    </div>
                    <div>
                      <h4 className="text-[14px] font-bold text-[#0F172A]">Allow Comments</h4>
                      <p className="text-[11px] font-medium text-[#8895A6]">Let the community leave feedback on your art.</p>
                    </div>
                  </div>
                  <button type="button" onClick={toggleComments} className={`w-11 h-6 rounded-full flex items-center transition-colors p-1 cursor-pointer ${data.allowComments ? 'bg-blue-500' : 'bg-gray-300'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out ${data.allowComments ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100 shrink-0 bg-white">
           <button 
             onClick={onClose}
             disabled={loading}
             className="px-5 py-2 text-[13px] font-bold text-[#0F172A] hover:bg-gray-50 rounded-lg transition-colors border border-transparent"
           >
             Cancel
           </button>
           <button 
             onClick={handleSave}
             disabled={loading}
             className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-[13px] shadow-md transition-all disabled:opacity-70"
             style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
           >
             {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
             Save Changes
           </button>
        </div>

      </div>
    </div>
  );
};

export default EditSketchbookModal;
