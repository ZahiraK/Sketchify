import React, { useState } from "react";
import { X, DollarSign, MessageCircle, BookOpen, Eye, Upload, Check, AlertCircle } from "lucide-react";
import FlipbookPreview from "./FlipbookPreview";

const CATEGORIES = [
  { value: "in_progress", label: "In Progress" },
  { value: "completed",   label: "Completed"   },
];

const ALL_TAG_SUGGESTIONS = [
  "Pencil", "Watercolor", "Ink", "Charcoal", "Digital", "Mixed Media",
  "Sketch", "Line Art", "Portrait", "Landscape", "Figure Drawing",
  "Gouache", "Acrylic", "Oil", "Pen & Ink", "Urban Sketching",
  "Architecture", "Botanical", "Abstract", "Character Design",
];

// ── Tag Input ──────────────────────────────────────────────────────────────────
const TagInput = ({ tags, onChange, brand, error }) => {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);

  const addTag = (val) => {
    const tag = val.trim();
    if (tag && !tags.includes(tag) && tags.length < 10) onChange([...tags, tag]);
    setInput("");
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  const suggestions = ALL_TAG_SUGGESTIONS.filter(
    (s) => !tags.includes(s) && s.toLowerCase().includes(input.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-2">
      {/* Tag chips + input */}
      <div
        className="flex flex-wrap gap-2 border-2 rounded-2xl px-3 py-2.5 min-h-[52px] items-center bg-white transition-all"
        style={{ 
          borderColor: error ? "#F87171" : focused ? brand : "#E2E8F0",
          backgroundColor: error ? "#FEF2F2" : "#ffffff"
        }}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] font-semibold text-white"
            style={{ backgroundColor: brand }}
          >
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="hover:opacity-70 transition-opacity">
              <X size={10} strokeWidth={3} />
            </button>
          </span>
        ))}
        {tags.length < 10 && (
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(input); }
              if (e.key === "Backspace" && !input && tags.length) removeTag(tags[tags.length - 1]);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => { setTimeout(() => setFocused(false), 150); }}
            placeholder={tags.length === 0 ? "e.g. Watercolor, Urban sketching…" : ""}
            className="outline-none text-[13px] text-[#0F172A] placeholder:text-[#9DAABB] bg-transparent flex-1 min-w-[120px]"
          />
        )}
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-1.5">
        {(focused && input ? suggestions : ALL_TAG_SUGGESTIONS.filter((s) => !tags.includes(s)))
          .slice(0, 8)
          .map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); addTag(s); }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 text-[#8895A6] hover:border-gray-300 hover:text-[#0F172A] transition-all bg-white"
            >
              + {s}
            </button>
          ))}
      </div>
      <p className="text-[10px] text-[#9DAABB] ml-1">
        Press Enter or comma to add · max 10 tags
      </p>
    </div>
  );
};

// ── Toggle ─────────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, brand }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 cursor-pointer flex-shrink-0"
    style={{ backgroundColor: checked ? brand : "#CBD5E1" }}
  >
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? "translate-x-5" : "translate-x-0"}`} />
  </button>
);

// ── Cover Picker ───────────────────────────────────────────────────────────────
const CoverPicker = ({ pages, coverFile, onChange, brand }) => {
  const fileRef = React.useRef(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="block text-[13px] font-bold text-[#0F172A]">
          Cover Image <span className="text-[#9DAABB] font-normal">(optional — defaults to starred page)</span>
        </label>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all"
          style={{
            borderColor: coverFile instanceof File ? brand : "#E2E8F0",
            color: coverFile instanceof File ? brand : "#64748B",
            backgroundColor: coverFile instanceof File ? `${brand}10` : "transparent"
          }}
        >
          <Upload size={13} />
          {coverFile instanceof File ? "Custom Selected" : "Upload Custom"}
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onChange({ type: "custom", file: e.target.files[0] })}
      />

      {/* Page thumbnails & Custom Cover */}
      {(pages.length > 0 || (coverFile instanceof File)) && (
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 mb-4">
          <p className="text-[11px] font-medium text-[#8895A6] mb-2">Select a cover or upload a custom one:</p>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            
            {/* Custom Cover Preview in list */}
            {coverFile instanceof File && (
              <button
                type="button"
                className="flex-shrink-0 w-16 h-20 rounded-xl overflow-hidden relative border-2 transition-all opacity-100"
                style={{ borderColor: brand }}
              >
                <img src={URL.createObjectURL(coverFile)} alt="Custom Cover" className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0 flex items-end justify-center pb-1"
                  style={{ background: `linear-gradient(transparent 50%, ${brand}90)` }}
                >
                  <Check size={10} className="text-white" />
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onChange({ type: "custom", file: null }); }}
                  className="absolute top-1 right-1 w-4 h-4 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors shadow-sm"
                  title="Remove custom cover"
                >
                  <X size={10} className="text-white" />
                </button>
              </button>
            )}

            {/* Recommended Covers from pages */}
            {pages.filter((p) => !p.isPDF).map((page, i) => {
              const hasCustom = coverFile instanceof File;
              // Only selected if there's NO custom cover, and this page isCover is true
              const isSelected = !hasCustom && page.isCover;
              // Gray out if a custom cover is present, OR if another page is selected
              const isGrayedOut = hasCustom || (!page.isCover && pages.some(p => p.isCover));

              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onChange({ type: "page", page })}
                  className={`flex-shrink-0 w-16 h-20 rounded-xl overflow-hidden relative border-2 transition-all ${
                    isGrayedOut ? "opacity-60 grayscale hover:grayscale-0 hover:opacity-100" : "opacity-100"
                  }`}
                  style={{ borderColor: isSelected ? brand : "transparent" }}
                >
                  <img src={page.preview} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                  {isSelected && (
                    <div
                      className="absolute inset-0 flex items-end justify-center pb-1"
                      style={{ background: `linear-gradient(transparent 50%, ${brand}90)` }}
                    >
                      <Check size={10} className="text-white" />
                    </div>
                  )}
                  <span className="absolute top-0.5 right-1 text-[8px] font-bold text-white drop-shadow">{i + 1}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main ───────────────────────────────────────────────────────────────────────
const Step4Publish = ({ data, setData, brand, forceErrors }) => {
  const [showPreview, setShowPreview] = useState(false);
  const set = (key, val) => setData((p) => ({ ...p, [key]: val }));

  const inputClass =
    "w-full border-2 border-[#E2E8F0] rounded-2xl px-4 py-3 text-[14px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] focus:border-[var(--brand)] bg-white";

  const handleCoverChange = ({ type, page, file }) => {
    if (type === "page") {
      // Mark this page as cover, unmark others
      const updatedPages = data.pages.map((p) => ({
        ...p,
        isCover: p.id === page.id,
      }));
      setData((p) => ({ ...p, pages: updatedPages, customCoverFile: null })); // Clear custom cover!
    } else if (type === "custom") {
      set("customCoverFile", file); // Handles both file object and null
    }
  };

  return (
    <div className="flex flex-col gap-7 py-4 animate-fadeIn">

      {/* ── Flipbook Preview ─────────────────────────────────────────────────── */}
      {data.pages.length > 0 && (
        <div
          className="flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all"
          style={{ borderColor: brand, backgroundColor: `${brand}08` }}
          onClick={() => setShowPreview(true)}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: brand }}>
              <BookOpen size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-[14px] text-[#0F172A]">Preview your flipbook</p>
              <p className="text-[12px] text-[#8895A6]">See how readers will experience your sketchbook</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-[12px] font-bold text-[#0F172A]">
            <Eye size={13} /> Preview
          </div>
        </div>
      )}

      {/* ── Cover Picker ─────────────────────────────────────────────────────── */}
      {data.pages.filter((p) => !p.isPDF).length > 0 && (
        <CoverPicker
          pages={data.pages}
          coverFile={data.customCoverFile}
          onChange={handleCoverChange}
          brand={brand}
        />
      )}

      {/* ── Description ──────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-2">
          Description <span className="text-[#9DAABB] font-normal">(optional)</span>
        </label>
        <textarea
          value={data.description || ""}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tell the story behind this sketchbook..."
          rows={4}
          maxLength={1000}
          className={`${inputClass} resize-none`}
        />
        <p className={`text-[11px] mt-1 ml-1 ${data.description?.length > 900 ? "text-orange-400" : "text-[#9DAABB]"}`}>
          {(data.description || "").length}/1000
        </p>
      </div>

      {/* ── Category ─────────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-3">
          Category <span className="text-[#9DAABB] font-normal">(optional)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = data.category === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => set("category", active ? null : cat.value)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-[13px] font-semibold transition-all cursor-pointer"
                style={{
                  borderColor:     active ? brand : "#E2E8F0",
                  backgroundColor: active ? `${brand}10` : "#fff",
                  color:           active ? brand : "#64748B",
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-2">
          Technique Tags <span className="text-[#9DAABB] font-normal">(optional — AI will auto-detect matching tags)</span>
        </label>
        <div>
          <TagInput
            tags={data.technique_tags}
            onChange={(t) => set("technique_tags", t)}
            brand={brand}
          />
        </div>
      </div>

      {/* ── Selling ──────────────────────────────────────────────────────────── */}
      <div className="bg-white border-2 border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <DollarSign size={18} className="text-green-600" />
            </div>
            <div>
              <p className="font-bold text-[14px] text-[#0F172A]">Sell this sketchbook</p>
              <p className="text-[12px] text-[#8895A6]">Set a price to monetize your work</p>
            </div>
          </div>
          <Toggle checked={data.is_for_sale} onChange={(v) => set("is_for_sale", v)} brand={brand} />
        </div>
        {data.is_for_sale && (
          <div className="p-5">
            <label className="block text-[12px] font-bold text-[#0F172A] mb-2">Price (MAD)</label>
            <div className="relative max-w-[200px]">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8895A6] font-bold text-[14px]">MAD</span>
              <input
                type="number"
                min="1"
                step="1"
                value={data.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="e.g. 49"
                className={`${inputClass} pl-14`}
              />
            </div>
            <p className="text-[11px] text-[#9DAABB] mt-1.5 ml-1">
              First 3 pages are shown as a free preview to buyers.
            </p>
          </div>
        )}
      </div>

      {/* ── Comments toggle ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between p-5 bg-white border-2 border-[#E2E8F0] rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <MessageCircle size={18} className="text-blue-500" />
          </div>
          <div>
            <p className="font-bold text-[14px] text-[#0F172A]">Allow comments</p>
            <p className="text-[12px] text-[#8895A6]">Let viewers leave feedback on your work</p>
          </div>
        </div>
        <Toggle checked={data.allow_comments ?? true} onChange={(v) => set("allow_comments", v)} brand={brand} />
      </div>

      {/* ── Flipbook Preview Modal ──────────────────────────────────────────── */}
      {showPreview && (
        <FlipbookPreview
          pages={data.pages}
          format={data.paper_format}
          brand={brand}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
};

export default Step4Publish;
