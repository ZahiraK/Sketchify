import React, { useState } from "react";
import { X, DollarSign, MessageCircle, BookOpen, Eye } from "lucide-react";
import FlipbookPreview from "./FlipbookPreview";

const CATEGORIES = [
  { value: "personal",     label: "Personal",     emoji: "✏️" },
  { value: "professional", label: "Professional", emoji: "💼" },
  { value: "completed",    label: "Completed",    emoji: "✅" },
];

// ── Tag Input ─────────────────────────────────────────────────────────────────
const TagInput = ({ tags, onChange, brand }) => {
  const [input, setInput] = useState("");

  const addTag = (val) => {
    const tag = val.trim();
    if (tag && !tags.includes(tag) && tags.length < 10) onChange([...tags, tag]);
    setInput("");
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  const SUGGESTIONS = ["Pencil", "Watercolor", "Ink", "Urban sketching", "Portrait", "Landscape", "Figure drawing", "Charcoal"];

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex flex-wrap gap-2 border-2 border-[#E2E8F0] rounded-2xl px-3 py-2.5 focus-within:border-[var(--brand,#6366F1)] transition-all min-h-[52px] items-center bg-white"
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] font-semibold text-white"
            style={{ backgroundColor: brand }}
          >
            {tag}
            <button type="button" onClick={() => removeTag(tag)}>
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
            placeholder={tags.length === 0 ? "e.g. Watercolor, Urban sketching..." : ""}
            className="outline-none text-[13px] text-[#0F172A] placeholder:text-[#9DAABB] bg-transparent flex-1 min-w-[120px]"
          />
        )}
      </div>
      {/* Quick-add suggestions */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.filter((s) => !tags.includes(s)).slice(0, 6).map((s) => (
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
      <p className="text-[10px] text-[#9DAABB] ml-1">Press Enter or comma to add · max 10 tags</p>
    </div>
  );
};

// ── Toggle ────────────────────────────────────────────────────────────────────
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

// ── Main ──────────────────────────────────────────────────────────────────────
const Step4Publish = ({ data, setData, brand }) => {
  const [showPreview, setShowPreview] = useState(false);
  const set = (key, val) => setData((p) => ({ ...p, [key]: val }));

  const inputClass = "w-full border-2 border-[#E2E8F0] rounded-2xl px-4 py-3 text-[14px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] focus:border-[var(--brand,#6366F1)] bg-white";

  return (
    <div className="flex flex-col gap-7 py-4 animate-fadeIn">

      {/* ── Flipbook Preview button ─────────────────────────────────────────── */}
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
            <Eye size={13} />
            Preview
          </div>
        </div>
      )}

      {/* ── Description ─────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-2">
          Description <span className="text-[#9DAABB] font-normal">(optional)</span>
        </label>
        <textarea
          value={data.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tell the story behind this sketchbook — where were you, what inspired you, what medium did you use?"
          rows={4}
          maxLength={1000}
          className={`${inputClass} resize-none`}
        />
        <p className={`text-[11px] mt-1 ml-1 ${data.description.length > 900 ? "text-orange-400" : "text-[#9DAABB]"}`}>
          {data.description.length}/1000
        </p>
      </div>

      {/* ── Category ────────────────────────────────────────────────────────── */}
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
                <span>{cat.emoji}</span>
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tags ────────────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-2">
          Tags <span className="text-[#9DAABB] font-normal">(optional)</span>
        </label>
        <TagInput
          tags={data.technique_tags}
          onChange={(t) => set("technique_tags", t)}
          brand={brand}
        />
      </div>

      {/* ── Selling ─────────────────────────────────────────────────────────── */}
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
            <label className="block text-[12px] font-bold text-[#0F172A] mb-2">
              Price (MAD)
            </label>
            <div className="relative">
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

      {/* ── Comments toggle ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between p-5 bg-white border-2 border-[#E2E8F0] rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <MessageCircle size={18} className="text-blue-500" />
          </div>
          <div>
            <p className="font-bold text-[14px] text-[#0F172A]">Allow comments</p>
            <p className="text-[12px] text-[#8895A6]">Let viewers leave feedback</p>
          </div>
        </div>
        <Toggle checked={data.allowComments} onChange={(v) => set("allowComments", v)} brand={brand} />
      </div>

      {/* ── Summary card ────────────────────────────────────────────────────── */}
      <div className="p-5 rounded-2xl border border-dashed border-gray-200 bg-gray-50">
        <p className="text-[12px] font-bold text-[#8895A6] uppercase tracking-widest mb-3">Summary</p>
        <div className="grid grid-cols-2 gap-2 text-[13px]">
          <span className="text-[#8895A6]">Format</span>
          <span className="font-semibold text-[#0F172A] uppercase">{data.paper_format}</span>
          <span className="text-[#8895A6]">Pages</span>
          <span className="font-semibold text-[#0F172A]">{data.pages.length}</span>
          <span className="text-[#8895A6]">Visibility</span>
          <span className="font-semibold text-[#0F172A] capitalize">{data.visibility}</span>
          <span className="text-[#8895A6]">For sale</span>
          <span className="font-semibold text-[#0F172A]">
            {data.is_for_sale ? `MAD ${data.price || "—"}` : "Free"}
          </span>
        </div>
      </div>

      {/* ── Flipbook Preview Modal ───────────────────────────────────────────── */}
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
