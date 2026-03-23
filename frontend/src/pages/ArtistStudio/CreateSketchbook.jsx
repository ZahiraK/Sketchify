import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { X, Plus } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import CustomDropdown from "../../components/ArtistStudio/CustomDropdown";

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
        <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] md:text-[12px] font-semibold text-white" style={{ backgroundColor: brand }}>
          {tag}
          <button type="button" onClick={() => removeTag(tag)}><X size={10} strokeWidth={3} /></button>
        </span>
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(input); }
          if (e.key === "Backspace" && !input && tags.length) removeTag(tags[tags.length - 1]);
        }}
        placeholder={tags.length === 0 ? "Add key words" : ""}
        className="outline-none text-[13px] text-[#0F172A] placeholder:text-[#9DAABB] bg-transparent flex-1 min-w-[80px]"
      />
    </div>
  );
};

// ── Toggle ────────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, brand }) => (
  <button type="button" onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 cursor-pointer flex-shrink-0"
    style={{ backgroundColor: checked ? brand : "#CBD5E1" }}>
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? "translate-x-5" : "translate-x-0"}`} />
  </button>
);

// ── Field Error ───────────────────────────────────────────────────────────────
const FieldError = ({ message }) => {
  if (!message) return null;
  return (
    <p className="text-red-500 text-[11px] mt-1 ml-0.5 font-medium flex items-center gap-1">
      <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {message}
    </p>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const CreateSketchbook = () => {
  const navigate = useNavigate();
  const user     = useSelector((state) => state.auth?.user);
  const brand    = user?.brand_color || "#6366F1";
  const fileRef  = useRef(null);

  const [form, setForm] = useState({
    title: "", collection_name: "", type: "", size: "",
    tags: ["Pen drawing", "Sketching", "2026"],
    description: "", visibility: "public",
    page_flip: true, ai_detection: false, cover_image: null,
  });
  const [errors, setErrors]             = useState({});
  const [coverPreview, setCoverPreview] = useState(null);
  const [dragOver, setDragOver]         = useState(false);
  const [loading, setLoading]           = useState(false);

  const set = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())
      e.title = "Sketchbook title is required.";
    else if (form.title.trim().length < 3)
      e.title = "Title must be at least 3 characters.";
    else if (form.title.trim().length > 100)
      e.title = "Title must be under 100 characters.";
    if (!form.type)
      e.type = "Please select a sketchbook type.";
    if (!form.size)
      e.size = "Please select a size.";
    if (form.tags.length === 0)
      e.tags = "Add at least one tag.";
    if (form.description.length > 1000)
      e.description = "Description must be under 1000 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCoverFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((e) => ({ ...e, cover_image: "Only image files are allowed." }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((e) => ({ ...e, cover_image: "Image must be under 5MB." }));
      return;
    }
    setErrors((e) => ({ ...e, cover_image: "" }));
    set("cover_image", file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      // Scroll to first error
      const firstError = document.querySelector(".text-red-500");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setLoading(true);
    try {
      const data = new FormData();
      data.append("title",          form.title.trim());
      data.append("description",    form.description);
      data.append("visibility",     form.visibility);
      data.append("category",       form.type);
      data.append("paper_format",   form.size);
      data.append("technique_tags", JSON.stringify(form.tags));
      if (form.cover_image) data.append("cover_image", form.cover_image);
      const res = await axiosInstance.post("/artist/sketchbooks", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Sketchbook created!");
      navigate(`/artist/sketchbooks/${res.data.sketchbook.id}`);
    } catch (err) {
      // Handle Laravel validation errors
      if (err.response?.data?.errors) {
        const serverErrors = {};
        Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
          serverErrors[key] = msgs[0];
        });
        setErrors(serverErrors);
      } else {
        toast.error(err.response?.data?.message || "Failed to create sketchbook");
      }
    } finally {
      setLoading(false);
    }
  };

  // Dynamic input class — red border when field has error
  const inputClass = (field) =>
    `w-full border-2 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-[13px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] bg-white font-poppins ${
      errors[field]
        ? "border-red-400 focus:border-red-400 bg-red-50/30"
        : "border-[#E2E8F0] focus:border-[var(--brand)]"
    }`;

  const labelClass = "block text-[12px] md:text-[13px] font-semibold text-[#0F172A] mb-1.5 md:mb-2";

  return (
    <div className="w-full max-w-2xl mx-auto px-3 md:px-4 py-6 md:py-10">
      <form onSubmit={handleSubmit} noValidate>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-8">

          <h2 className="text-[18px] md:text-[24px] font-bold text-[#0F172A] text-center mb-5 md:mb-8 tracking-tight">
            Create a New Digital Sketchbook
          </h2>

          {/* ── Cover Upload ────────────────────────────────────────────── */}
          <div className="mb-5 md:mb-6">
            <label className={labelClass}>
              Sketchbook Cover
              <span className="text-[#9DAABB] font-normal ml-1">(optional)</span>
            </label>
            <div
              onClick={() => fileRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleCoverFile(e.dataTransfer.files[0]); }}
              className="border-2 border-dashed rounded-xl p-5 md:p-8 flex flex-col items-center gap-3 cursor-pointer transition-all"
              style={{
                borderColor: errors.cover_image ? "#F87171" : dragOver ? brand : "#E2E8F0",
                backgroundColor: dragOver ? `${brand}08` : "#FAFAFA",
              }}
            >
              {coverPreview ? (
                <div className="relative w-full">
                  <img src={coverPreview} alt="Cover" className="w-full h-36 md:h-48 object-cover rounded-xl" />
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
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: brand }}>
                    <Plus size={22} className="text-white" strokeWidth={2.5} />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-[#0F172A] text-[13px] md:text-[14px]">Upload Cover image</p>
                    <p className="text-[#8895A6] text-[11px] md:text-[12px] mt-1 hidden sm:block">Drag and Drop your cover here, or click to browse</p>
                    <p className="text-[#8895A6] text-[11px] mt-1 sm:hidden">Tap to browse</p>
                    <p className="text-[#9DAABB] text-[10px] mt-0.5">JPG, PNG, WEBP · Max 5MB</p>
                  </div>
                  <button type="button" className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#0F172A] text-[12px] font-semibold rounded-lg transition-colors">
                    Select File
                  </button>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleCoverFile(e.target.files[0])} />
            <FieldError message={errors.cover_image} />
          </div>

          {/* ── Title + Collection ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mb-4">
            <div>
              <label className={labelClass}>
                Sketchbook Title <span className="text-red-400">*</span>
              </label>
              <input
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Summer 2023 Travels"
                className={inputClass("title")}
              />
              <FieldError message={errors.title} />
            </div>
            <div>
              <label className={labelClass}>
                Collection Name <span className="text-[#9DAABB] font-normal">(optional)</span>
              </label>
              <input
                value={form.collection_name}
                onChange={(e) => set("collection_name", e.target.value)}
                placeholder="e.g. Landscape Series"
                className={inputClass("collection_name")}
              />
            </div>
          </div>

          {/* ── Type + Size ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4">
            <div>
              <label className={labelClass}>
                Sketchbook Type <span className="text-red-400">*</span>
              </label>
              <CustomDropdown
                options={[
                  { label: "Select Type",  value: ""             },
                  { label: "Personal",     value: "personal"     },
                  { label: "Professional", value: "professional" },
                  { label: "Completed",    value: "completed"    },
                ]}
                value={form.type}
                onChange={(v) => set("type", v)}
                brand={errors.type ? "#EF4444" : brand}
                variant="field"
                className="w-full"
              />
              <FieldError message={errors.type} />
            </div>
            <div>
              <label className={labelClass}>
                Size <span className="text-red-400">*</span>
              </label>
              <CustomDropdown
                options={[
                  { label: "Select Size", value: ""       },
                  { label: "A4",          value: "A4"     },
                  { label: "A5",          value: "A5"     },
                  { label: "A3",          value: "A3"     },
                  { label: "B5",          value: "B5"     },
                  { label: "Square",      value: "Square" },
                  { label: "Pocket",      value: "Pocket" },
                ]}
                value={form.size}
                onChange={(v) => set("size", v)}
                brand={errors.size ? "#EF4444" : brand}
                variant="field"
                className="w-full"
              />
              <FieldError message={errors.size} />
            </div>
          </div>

          {/* ── Tags ────────────────────────────────────────────────────── */}
          <div className="mb-4">
            <label className={labelClass}>
              Tags <span className="text-red-400">*</span>
            </label>
            <div style={{ outline: errors.tags ? "2px solid #F87171" : "none", borderRadius: 12 }}>
              <TagInput
                tags={form.tags}
                onChange={(t) => { set("tags", t); if (t.length > 0) setErrors((e) => ({ ...e, tags: "" })); }}
                brand={brand}
              />
            </div>
            {!errors.tags
              ? <p className="text-[10px] md:text-[11px] text-[#9DAABB] mt-1.5 ml-1">Press enter or comma to add tags</p>
              : <FieldError message={errors.tags} />
            }
          </div>

          {/* ── Description ─────────────────────────────────────────────── */}
          <div className="mb-5 md:mb-6">
            <label className={labelClass}>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Tell the story behind the sketchbook"
              rows={3}
              maxLength={1000}
              className={`${inputClass("description")} resize-none`}
            />
            <div className="flex items-start justify-between mt-1">
              <FieldError message={errors.description} />
              <p className={`text-[10px] ml-auto ${form.description.length > 900 ? "text-orange-400" : "text-[#9DAABB]"}`}>
                {form.description.length}/1000
              </p>
            </div>
          </div>

          {/* ── Privacy ─────────────────────────────────────────────────── */}
          <div className="mb-5 md:mb-6">
            <label className={labelClass}>Privacy Settings</label>
            <div className="grid grid-cols-2 gap-2 md:gap-3">
              {[
                { value: "public",  label: "Public",  sub: "Anyone can view"  },
                { value: "private", label: "Private", sub: "Only you can view" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set("visibility", opt.value)}
                  className="flex items-center gap-2 md:gap-3 p-3 md:p-4 rounded-xl border-2 transition-all text-left"
                  style={{
                    borderColor:     form.visibility === opt.value ? brand : "#E2E8F0",
                    backgroundColor: form.visibility === opt.value ? `${brand}08` : "#fff",
                  }}
                >
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: form.visibility === opt.value ? brand : "#CBD5E1" }}>
                    {form.visibility === opt.value && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brand }} />}
                  </div>
                  <div>
                    <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px]">{opt.label}</p>
                    <p className="text-[#8895A6] text-[10px] md:text-[11px]">{opt.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Toggles ─────────────────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mb-6 md:mb-8 py-4 border-t border-b border-gray-100">
            {[
              { key: "page_flip",    label: "Enable Page Flip Animation", sub: "Interactive 3D viewing mode"   },
              { key: "ai_detection", label: "AI Style Detection",         sub: "Auto-tagging for your artwork" },
            ].map(({ key, label, sub }) => (
              <div key={key} className="flex items-center justify-between sm:justify-start gap-3">
                <div>
                  <p className="font-semibold text-[#0F172A] text-[12px] md:text-[13px]">{label}</p>
                  <p className="text-[#8895A6] text-[10px] md:text-[11px]">{sub}</p>
                </div>
                <Toggle checked={form[key]} onChange={(v) => set(key, v)} brand={brand} />
              </div>
            ))}
          </div>

          {/* ── Submit ──────────────────────────────────────────────────── */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 md:py-4 rounded-xl text-white font-bold text-[14px] md:text-[15px] transition-all disabled:opacity-60"
            style={{ backgroundColor: brand, boxShadow: `0 4px 20px ${brand}40` }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            {loading ? "Creating..." : "Create and Start Uploading"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/artist/sketchbooks")}
            className="w-full mt-3 text-center text-[12px] md:text-[13px] text-[#8895A6] hover:text-[#0F172A] transition-colors py-1"
          >
            Cancel and return to dashboard
          </button>
        </div>

        <p className="text-center text-[10px] md:text-[11px] text-[#9DAABB] mt-4 md:mt-6">
          Your art work is encrypted and secure with Sketchfiy Cloud
        </p>
      </form>
    </div>
  );
};

export default CreateSketchbook;
