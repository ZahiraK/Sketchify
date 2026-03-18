import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, Plus, ChevronDown } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

// ── Tag Input ─────────────────────────────────────────────────────────────────
const TagInput = ({ tags, onChange, brand }) => {
  const [input, setInput] = useState("");

  const addTag = (val) => {
    const tag = val.trim();
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setInput("");
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  return (
    <div className="flex flex-wrap gap-2 border-2 border-[#E2E8F0] rounded-xl px-3 py-2 focus-within:border-[var(--brand)] transition-all min-h-[46px] items-center">
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 px-3 py-1 rounded-lg text-[12px] font-semibold text-white"
          style={{ backgroundColor: brand }}
        >
          {tag}
          <button type="button" onClick={() => removeTag(tag)}>
            <X size={10} strokeWidth={3} />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(input);
          }
          if (e.key === "Backspace" && !input && tags.length) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        placeholder={tags.length === 0 ? "Add key words" : ""}
        className="outline-none text-[13px] text-[#0F172A] placeholder:text-[#9DAABB] bg-transparent flex-1 min-w-[100px]"
      />
    </div>
  );
};

// ── Toggle Switch ─────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, brand }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 cursor-pointer"
    style={{ backgroundColor: checked ? brand : "#CBD5E1" }}
  >
    <div
      className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${
        checked ? "translate-x-5" : "translate-x-0"
      }`}
    />
  </button>
);

// ── Main Component ────────────────────────────────────────────────────────────
const CreateSketchbook = () => {
  const navigate = useNavigate();
  const user     = useSelector((state) => state.auth?.user);
  const brand    = user?.brand_color || "#6366F1";
  const fileRef  = useRef(null);

  const [form, setForm] = useState({
    title:           "",
    collection_name: "",
    type:            "",
    size:            "",
    tags:            ["Pen drawing", "Sketching", "2026"],
    description:     "",
    visibility:      "public",
    page_flip:       true,
    ai_detection:    false,
    cover_image:     null,
  });
  const [coverPreview, setCoverPreview] = useState(null);
  const [dragOver, setDragOver]         = useState(false);
  const [loading, setLoading]           = useState(false);

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleCoverFile = (file) => {
    if (!file) return;
    set("cover_image", file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleCoverFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Sketchbook title is required"); return; }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("title",       form.title);
      data.append("description", form.description);
      data.append("visibility",  form.visibility);
      data.append("category",    form.type || "");
      data.append("paper_format",form.size || "");
      data.append("technique_tags", JSON.stringify(form.tags));
      if (form.cover_image) data.append("cover_image", form.cover_image);

      const res = await axiosInstance.post("/artist/sketchbooks", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Sketchbook created!");
      navigate(`/artist/sketchbooks/${res.data.sketchbook.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create sketchbook");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border-2 border-[#E2E8F0] rounded-xl px-4 py-3 text-[13px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] focus:border-[var(--brand)] bg-white font-poppins";
  const labelClass = "block text-[13px] font-semibold text-[#0F172A] mb-2";

  return (
    <div
      className="min-h-screen bg-[#F6F7F9] font-poppins"
      style={{ "--brand": brand }}
    >

      {/* Form */}
      <div className="max-w-2xl mx-auto px-4 py-10">
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

            {/* Title */}
            <h2 className="text-[24px] font-bold text-[#0F172A] text-center mb-8 tracking-tight">
              Create a New Digital Sketchbook
            </h2>

            {/* Cover Upload */}
            <div className="mb-6">
              <label className={labelClass}>Sketchbook Cover</label>
              <div
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all"
                style={{
                  borderColor: dragOver ? brand : "#E2E8F0",
                  backgroundColor: dragOver ? `${brand}08` : "#FAFAFA",
                }}
              >
                {coverPreview ? (
                  <div className="relative w-full">
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="w-full h-48 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setCoverPreview(null); set("cover_image", null); }}
                      className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md"
                    >
                      <X size={12} className="text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: brand }}
                    >
                      <Plus size={24} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div className="text-center">
                      <p className="text-[#0F172A] text-[14px]">Upload Cover image</p>
                      <p className="text-[#8895A6] text-[12px] mt-1">
                        Drag and Drop your sketchbook cover here, or click to browse
                      </p>
                    </div>
                    <button
                      type="button"
                      className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-[#0F172A] text-[12px] font-semibold rounded-lg transition-colors"
                    >
                      Select File
                    </button>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleCoverFile(e.target.files[0])}
              />
            </div>

            {/* Title + Collection */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelClass}>Sketchbook Title</label>
                <input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="e.g. Summer 2023 Travels"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Collection Name <span className="text-[#9DAABB] font-normal">(optional)</span></label>
                <input
                  value={form.collection_name}
                  onChange={(e) => set("collection_name", e.target.value)}
                  placeholder="e.g. Landscape Series"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Type + Size */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelClass}>Sketchbook Type</label>
                <div className="relative">
                  <select
                    value={form.type}
                    onChange={(e) => set("type", e.target.value)}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">Select Type</option>
                    <option value="personal">Personal</option>
                    <option value="professional">Professional</option>
                    <option value="completed">Completed</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8895A6] pointer-events-none" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Size</label>
                <div className="relative">
                  <select
                    value={form.size}
                    onChange={(e) => set("size", e.target.value)}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">Select Size</option>
                    <option value="A4">A4</option>
                    <option value="A5">A5</option>
                    <option value="A3">A3</option>
                    <option value="B5">B5</option>
                    <option value="Square">Square</option>
                    <option value="Pocket">Pocket</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8895A6] pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="mb-4">
              <label className={labelClass}>Tags</label>
              <TagInput
                tags={form.tags}
                onChange={(tags) => set("tags", tags)}
                brand={brand}
              />
              <p className="text-[11px] text-[#9DAABB] mt-1.5 ml-1">
                Press enter or comma to add tags
              </p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className={labelClass}>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Tell the story behind the sketchbook"
                rows={4}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Privacy Settings */}
            <div className="mb-6">
              <label className={labelClass}>Privacy Settings</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "public",  label: "Public",  sub: "Anyone can view"  },
                  { value: "private", label: "Private", sub: "Only you can view" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => set("visibility", opt.value)}
                    className="flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left"
                    style={{
                      borderColor: form.visibility === opt.value ? brand : "#E2E8F0",
                      backgroundColor: form.visibility === opt.value ? `${brand}08` : "#fff",
                    }}
                  >
                    <div
                      className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                      style={{ borderColor: form.visibility === opt.value ? brand : "#CBD5E1" }}
                    >
                      {form.visibility === opt.value && (
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brand }} />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A] text-[13px]">{opt.label}</p>
                      <p className="text-[#8895A6] text-[11px]">{opt.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="flex items-center justify-between mb-8 py-4 border-t border-b border-gray-100">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-semibold text-[#0F172A] text-[13px]">Enable Page Flip Animation</p>
                    <p className="text-[#8895A6] text-[11px]">Interactive 3D viewing mode</p>
                  </div>
                  <Toggle checked={form.page_flip} onChange={(v) => set("page_flip", v)} brand={brand} />
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-semibold text-[#0F172A] text-[13px]">AI Style Detection</p>
                    <p className="text-[#8895A6] text-[11px]">Auto-tagging for your artwork</p>
                  </div>
                  <Toggle checked={form.ai_detection} onChange={(v) => set("ai_detection", v)} brand={brand} />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl text-white font-bold text-[15px] transition-all disabled:opacity-60"
              style={{
                backgroundColor: brand,
                boxShadow: `0 4px 20px ${brand}40`,
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              {loading ? "Creating..." : "Create and Start Uploading"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/artist/sketchbooks")}
              className="w-full mt-3 text-center text-[13px] text-[#8895A6] hover:text-[#0F172A] transition-colors"
            >
              Cancel and return to dashboard
            </button>
          </div>

          {/* Security note */}
          <p className="text-center text-[11px] text-[#9DAABB] mt-6">
            Your art work is encrypted and secure with Sketchfiy Cloud
          </p>
        </form>
      </div>

    
    </div>
  );
};

export default CreateSketchbook;