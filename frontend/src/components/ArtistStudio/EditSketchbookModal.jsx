import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Loader2, Globe, Lock, DollarSign, MessageCircle, ImagePlus, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axios';

const CATEGORIES = [
  { id: 'personal',     label: 'Personal',     emoji: '✏️' },
  { id: 'professional', label: 'Professional', emoji: '💼' },
  { id: 'completed',    label: 'Completed',    emoji: '✅' },
];

const ALL_SUGGESTIONS = [
  'Watercolor', 'Ink', 'Pencil', 'Charcoal', 'Digital', 'Mixed Media',
  'Sketch', 'Line Art', 'Portrait', 'Landscape', 'Figure Drawing',
  'Gouache', 'Acrylic', 'Oil', 'Pen & Ink', 'Urban Sketching',
  'Architecture', 'Botanical', 'Abstract', 'Character Design',
];

const fmt = (url) => url && !url.startsWith('http') ? `http://127.0.0.1:8000/storage/${url}` : url;

// ── Toggle ─────────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, activeColor }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 cursor-pointer flex-shrink-0"
    style={{ backgroundColor: checked ? activeColor : '#CBD5E1' }}
  >
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

// ── Cover Picker Section ──────────────────────────────────────────────────────
const CoverSection = ({ sketchbookId, currentCover, brand, onCoverChange }) => {
  const [pages, setPages]       = useState([]);
  const [loadingPages, setLoadingPages] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    axiosInstance.get(`/artist/sketchbooks/${sketchbookId}`)
      .then((r) => setPages((r.data.pages || []).filter((p) => p.thumbnail || p.display)))
      .catch(() => {})
      .finally(() => setLoadingPages(false));
  }, [sketchbookId]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('cover_image', file);
      const res = await axiosInstance.post(`/artist/sketchbooks/${sketchbookId}`, fd, {
        params: { _method: 'PUT' },
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onCoverChange(res.data.sketchbook?.cover?.image || null);
      toast.success('Cover updated');
    } catch {
      toast.error('Failed to upload cover');
    } finally {
      setUploading(false);
    }
  };

  const selectPageAsCover = async (page) => {
    const imageUrl = fmt(page.thumbnail || page.display);
    try {
      await axiosInstance.put(`/artist/sketchbooks/${sketchbookId}`, {
        cover_image_url_override: imageUrl,
      });
      onCoverChange(imageUrl);
      toast.success('Cover updated');
    } catch {
      toast.error('Failed to set cover');
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Cover Image</label>
        {uploading && (
          <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: brand }} />
        )}
      </div>

      {/* Current cover */}
      <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
        {currentCover ? (
          <img src={fmt(currentCover)} alt="cover" className="w-12 h-16 object-cover rounded-lg border border-gray-200 flex-shrink-0" />
        ) : (
          <div className="w-12 h-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center flex-shrink-0">
            <ImagePlus size={16} className="text-[#CBD5E1]" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-[#0F172A]">
            {currentCover ? 'Current cover' : 'No cover image'}
          </p>
          <p className="text-[11px] text-[#8895A6] mt-0.5">
            Pick a page below or upload a custom image
          </p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-2 flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all"
            style={{ borderColor: brand, color: brand }}
          >
            <ImagePlus size={11} />
            Upload custom cover
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])} />
        </div>
      </div>

      {/* Page thumbnails */}
      {loadingPages ? (
        <div className="h-16 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: brand }} />
        </div>
      ) : pages.length > 0 ? (
        <div>
          <p className="text-[11px] text-[#8895A6] mb-2 font-medium">Or select a page as cover:</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {pages.map((page, i) => {
              const src = fmt(page.thumbnail || page.display);
              const isCurrent = currentCover && (currentCover.includes(page.thumbnail) || currentCover === fmt(page.thumbnail));
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => selectPageAsCover(page)}
                  className="relative flex-shrink-0 w-12 h-16 rounded-lg overflow-hidden border-2 transition-all"
                  style={{ borderColor: isCurrent ? brand : 'transparent' }}
                >
                  <img src={src} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                  {isCurrent && (
                    <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: `${brand}60` }}>
                      <Check size={12} className="text-white" />
                    </div>
                  )}
                  <span className="absolute bottom-0 left-0 right-0 text-center text-[8px] font-bold text-white bg-black/40 py-0.5">
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#CBD5E1]">No pages uploaded yet — upload a custom cover image above.</p>
      )}
    </div>
  );
};

// ── Main ───────────────────────────────────────────────────────────────────────
const EditSketchbookModal = ({ sketchbook, brand = '#6366F1', onClose, onSuccess }) => {
  const [loading,  setLoading]  = useState(false);
  const [coverUrl, setCoverUrl] = useState(sketchbook.cover?.image || null);
  const [tagInput, setTagInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [data, setData] = useState({
    title:           sketchbook.title || '',
    description:     sketchbook.description || '',
    category:        sketchbook.category || null,
    technique_tags:  sketchbook.technique_tags || [],
    visibility:      sketchbook.visibility || 'public',
    is_for_sale:     sketchbook.is_for_sale ?? false,
    price:           sketchbook.price || '',
    allow_comments:  sketchbook.allow_comments !== false,
  });

  const handleChange = (e) => setData((p) => ({ ...p, [e.target.name]: e.target.value }));

  // Tags
  const addTag = (raw) => {
    const tag = raw.trim();
    if (!tag || tag.length < 2 || data.technique_tags.includes(tag) || data.technique_tags.length >= 10) return;
    setData((p) => ({ ...p, technique_tags: [...p.technique_tags, tag] }));
    setTagInput('');
    setShowSuggestions(false);
  };

  const removeTag = (tag) =>
    setData((p) => ({ ...p, technique_tags: p.technique_tags.filter((t) => t !== tag) }));

  const filteredSuggestions = ALL_SUGGESTIONS.filter(
    (t) => !data.technique_tags.includes(t) && t.toLowerCase().includes(tagInput.toLowerCase())
  );

  const visibleSuggestions = tagInput
    ? filteredSuggestions.slice(0, 6)
    : ALL_SUGGESTIONS.filter((t) => !data.technique_tags.includes(t)).slice(0, 8);

  // Save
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
      toast.success('Sketchbook updated');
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col md:max-h-[90vh] max-h-screen overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-[18px] font-bold text-[#0F172A]">Edit Sketchbook</h2>
            <p className="text-[12px] font-medium text-[#8895A6] mt-0.5 truncate max-w-[280px]">
              "{sketchbook.title}"
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAFAFA]">

          {/* Cover Picker */}
          <CoverSection
            sketchbookId={sketchbook.id}
            currentCover={coverUrl}
            brand={brand}
            onCoverChange={setCoverUrl}
          />

          {/* Title */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2">
            <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">
              Sketchbook Title <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-sketchbook-title"
              type="text"
              name="title"
              value={data.title}
              onChange={handleChange}
              placeholder="Enter a title"
              className="w-full border-2 border-gray-100 focus:border-[var(--brand)] rounded-xl px-4 py-3 outline-none text-[#0F172A] text-[14px] font-medium transition-all bg-gray-50 focus:bg-white"
              style={{ '--brand': brand }}
            />
          </div>

          {/* Description */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex justify-between">
              <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Description</label>
              <span className="text-gray-400 text-[11px] font-medium">Optional</span>
            </div>
            <textarea
              name="description"
              value={data.description}
              onChange={handleChange}
              rows={3}
              placeholder="What inspired this collection?"
              className="w-full border-2 border-gray-100 focus:border-[var(--brand)] rounded-xl px-4 py-3 outline-none text-[#0F172A] text-[14px] font-medium resize-none placeholder:text-gray-400 bg-gray-50 focus:bg-white transition-all"
              style={{ '--brand': brand }}
            />
          </div>

          {/* Category + Visibility */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Category */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Category</label>
              <div className="flex flex-col gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setData((p) => ({ ...p, category: p.category === cat.id ? null : cat.id }))}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-semibold border-2 transition-colors text-left"
                    style={data.category === cat.id
                      ? { borderColor: brand, backgroundColor: `${brand}08`, color: brand }
                      : { borderColor: '#F1F5F9', color: '#64748B' }}
                  >
                    <div
                      className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                      style={{ borderColor: data.category === cat.id ? brand : '#CBD5E1' }}
                    >
                      {data.category === cat.id && (
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: brand }} />
                      )}
                    </div>
                    <span>{cat.emoji}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visibility */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">Visibility</label>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'public',  label: 'Public',  Icon: Globe, sub: 'Discoverable by everyone' },
                  { id: 'private', label: 'Private', Icon: Lock,  sub: 'Only visible to you' },
                ].map(({ id, label, Icon, sub }) => {
                  const sel = data.visibility === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setData((p) => ({ ...p, visibility: id }))}
                      className="flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left"
                      style={sel
                        ? { borderColor: brand, backgroundColor: `${brand}08` }
                        : { borderColor: '#F1F5F9', backgroundColor: 'transparent' }}
                    >
                      <Icon size={15} style={{ color: sel ? brand : '#94A3B8' }} />
                      <div>
                        <p className="text-[13px] font-bold" style={{ color: sel ? '#0F172A' : '#64748B' }}>{label}</p>
                        <p className="text-[10px] text-[#94A3B8]">{sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
            <label className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wide">
              Technique Tags <span className="text-gray-400 font-normal normal-case text-[10px]">max 10</span>
            </label>

            {/* Tag chips */}
            <div className="flex flex-wrap gap-2 border-2 border-gray-100 focus-within:border-[var(--brand)] rounded-xl p-3 min-h-[52px] items-center transition-all"
              style={{ '--brand': brand }}>
              {data.technique_tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] font-semibold text-white"
                  style={{ backgroundColor: brand }}
                >
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:opacity-70">
                    <X size={10} strokeWidth={3} />
                  </button>
                </span>
              ))}
              {data.technique_tags.length < 10 && (
                <div className="flex-1 relative min-w-[100px]">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => { setTagInput(e.target.value); setShowSuggestions(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput); }
                      if (e.key === 'Backspace' && !tagInput && data.technique_tags.length) removeTag(data.technique_tags[data.technique_tags.length - 1]);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder="Type and press enter…"
                    className="w-full bg-transparent text-[13px] outline-none font-medium text-[#0F172A] placeholder:text-gray-300"
                  />
                  {showSuggestions && visibleSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 mt-2 w-52 bg-white border border-gray-100 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto">
                      {visibleSuggestions.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); addTag(t); }}
                          className="w-full text-left px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:bg-gray-50 transition-colors"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick-add chips */}
            <div className="flex flex-wrap gap-1.5">
              {ALL_SUGGESTIONS.filter((s) => !data.technique_tags.includes(s)).slice(0, 8).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addTag(s)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 text-[#8895A6] hover:border-gray-300 hover:text-[#0F172A] transition-all bg-white"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Monetization & Comments */}
          {data.visibility !== 'private' && (
            <div className="space-y-3">
              {/* Sell */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                      <DollarSign size={16} className="text-green-600" />
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#0F172A]">Sell this Sketchbook</p>
                      <p className="text-[11px] text-[#8895A6]">Allow collectors to purchase PDF access</p>
                    </div>
                  </div>
                  <Toggle
                    checked={data.is_for_sale}
                    onChange={(v) => setData((p) => ({ ...p, is_for_sale: v, price: v ? p.price : '' }))}
                    activeColor="#22C55E"
                  />
                </div>
                {data.is_for_sale && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                    <label className="block text-[11px] font-bold text-[#8895A6] mb-2 uppercase tracking-wide">Set Your Price</label>
                    <div className="relative w-1/2">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#8895A6]">MAD</div>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        name="price"
                        value={data.price}
                        onChange={handleChange}
                        placeholder="e.g. 49"
                        className="w-full pl-16 pr-4 py-3 rounded-lg border border-gray-200 text-[#0F172A] font-bold text-[14px] outline-none focus:border-green-400 transition-colors bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Comments */}
              <div className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-xl shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center">
                    <MessageCircle size={16} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#0F172A]">Allow Comments</p>
                    <p className="text-[11px] text-[#8895A6]">Let the community leave feedback</p>
                  </div>
                </div>
                <Toggle
                  checked={data.allow_comments}
                  onChange={(v) => setData((p) => ({ ...p, allow_comments: v }))}
                  activeColor="#3B82F6"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100 shrink-0 bg-white">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2 text-[13px] font-bold text-[#64748B] hover:bg-gray-50 rounded-lg transition-colors"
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
