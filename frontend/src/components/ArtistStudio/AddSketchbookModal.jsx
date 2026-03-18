import React, { useState, useRef } from "react";
import { X, Upload } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

const CATEGORIES = ["personal", "professional", "completed"];
const TECHNIQUES = ["Watercolor", "Ink", "Digital", "Oil Paint", "Pencil", "Procreate", "Charcoal", "Acrylic"];

const AddSketchbookModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    cover_color: "#6366F1",
    paper_brand: "",
    paper_format: "",
    paper_type: "",
    technique_tags: [],
    visibility: "private",
  });
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleTechnique = (tag) => {
    setForm((prev) => ({
      ...prev,
      technique_tags: prev.technique_tags.includes(tag)
        ? prev.technique_tags.filter((t) => t !== tag)
        : [...prev.technique_tags, tag],
    }));
  };

  const handleCoverFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === "technique_tags") {
          data.append(key, JSON.stringify(val));
        } else if (val !== "") {
          data.append(key, val);
        }
      });
      if (coverFile) data.append("cover_image", coverFile);

      const res = await axiosInstance.post("/artist/sketchbooks", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Sketchbook created!");
      onCreated(res.data.sketchbook);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create sketchbook";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Shared input style
  const inputClass =
    "w-full border-2 border-[#E2E8F0] rounded-xl px-4 py-2.5 text-[13px] outline-none focus:border-[#6366F1] hover:border-[#A1A3FE] transition-all text-[#0F172A] placeholder:text-[#9DAABB]";

  const labelClass =
    "block text-[11px] font-semibold text-[#0F172A] uppercase tracking-wide mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-[#0F172A] text-[18px]">New Sketchbook</h2>
            <p className="text-[#8895A6] text-[12px]">Upload or Create Digital Cover</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={16} className="text-[#8895A6]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

          {/* Cover upload + color picker */}
          <div className="flex gap-4 items-start">
            <div
              onClick={() => fileRef.current.click()}
              className="w-20 h-24 rounded-xl border-2 border-dashed border-[#E2E8F0] flex items-center justify-center cursor-pointer hover:border-[#6366F1] transition-all overflow-hidden flex-shrink-0"
              style={!coverPreview ? { backgroundColor: form.cover_color + "22" } : {}}
            >
              {coverPreview ? (
                <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <Upload size={18} className="text-[#9DAABB]" />
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleCoverFile} className="hidden" />

            <div className="flex-1 space-y-2">
              <label className={labelClass}>Cover Color</label>
              <input
                type="color"
                value={form.cover_color}
                onChange={(e) => setForm({ ...form, cover_color: e.target.value })}
                className="w-full h-10 rounded-xl border-2 border-[#E2E8F0] cursor-pointer"
              />
              <p className="text-[11px] text-[#8895A6]">Used when no cover image is set</p>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className={labelClass}>Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Street Art Sketchbook"
              className={inputClass}
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What's this sketchbook about?"
              rows={2}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Category + Visibility */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Category</label>
              <select name="category" value={form.category} onChange={handleChange} className={`${inputClass} appearance-none`}>
                <option value="">None</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Visibility</label>
              <select name="visibility" value={form.visibility} onChange={handleChange} className={`${inputClass} appearance-none`}>
                <option value="private">Private</option>
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
              </select>
            </div>
          </div>

          {/* Paper metadata */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Brand</label>
              <input name="paper_brand" value={form.paper_brand} onChange={handleChange} placeholder="Moleskine" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Format</label>
              <input name="paper_format" value={form.paper_format} onChange={handleChange} placeholder="A4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Paper Type</label>
              <input name="paper_type" value={form.paper_type} onChange={handleChange} placeholder="Grain Fin" className={inputClass} />
            </div>
          </div>

          {/* Technique tags */}
          <div>
            <label className={labelClass}>Techniques</label>
            <div className="flex flex-wrap gap-2">
              {TECHNIQUES.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTechnique(tag)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold border-2 transition-all
                    ${form.technique_tags.includes(tag)
                      ? "bg-[#6366F1] text-white border-[#6366F1]"
                      : "bg-white text-[#8895A6] border-[#E2E8F0] hover:border-[#A1A3FE]"
                    }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border-2 border-[#E2E8F0] text-[#8895A6] font-semibold text-[13px] hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-[#6366F1] text-white font-bold text-[13px] hover:bg-[#A1A3FE] transition-colors shadow-lg shadow-[#6366F1]/20 disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create Sketchbook"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSketchbookModal;