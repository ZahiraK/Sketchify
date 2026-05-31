import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateUser } from "../../features/authSlice";
import {
  ArrowLeft, Camera, Check, Eye, EyeOff, Loader2,
  Instagram, Globe, PenTool,
} from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import { formatCurrency } from "../../utils/currency";

// ─────────────────────────────────────────────────────────────────────────────
// SHARED VALIDATION UTILITIES (mirrored from onboarding steps)
// ─────────────────────────────────────────────────────────────────────────────

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];

const isKeyboardRun = (value) => {
  const lower = value.toLowerCase().replace(/\s/g, "");
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i <= row.length - 4; i++) {
      const forward = row.slice(i, i + 4);
      const backward = forward.split("").reverse().join("");
      if (lower.includes(forward) || lower.includes(backward)) return true;
    }
  }
  return false;
};

const hasRepeatingChars = (value) =>
  /(.)\1{2,}/.test(value.toLowerCase().replace(/\s/g, ""));

const hasEnoughVowels = (value) => {
  const letters = value.replace(/\s/g, "");
  if (letters.length === 0) return true;
  const vowels = (letters.match(/[aeiouàâäéèêëîïôùûüÿæœ]/gi) || []).length;
  return vowels / letters.length >= 0.2;
};

const hasTwoWords = (value) =>
  value.trim().split(/\s+/).filter(Boolean).length >= 2;

/** Used for display name (isName=true) and studio name (isName=false) */
const localSpamCheck = (value, isName = false) => {
  if (hasRepeatingChars(value))
    return "This doesn't look like a real name — try something genuine";
  if (isKeyboardRun(value))
    return "Looks like keyboard spam — please enter a real name";
  if (!hasEnoughVowels(value))
    return "Name must contain vowels — please enter a real name";
  if (isName && !hasTwoWords(value))
    return "Please enter your first and last name (e.g. 'Sara Ahmed')";
  return null;
};

/** Namsor API — checks if a full name looks like a real person's name */
const NAMSOR_API_KEY = "cf4f99ef233bfdc21b1366346a4b397c";

const checkRealNameWithNamsor = async (fullName) => {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || "";
  const lastName = parts.slice(1).join(" ") || "";
  try {
    const response = await fetch(
      `https://v2.namsor.com/NamSorAPIv2/api2/json/gender/${encodeURIComponent(firstName)}/${encodeURIComponent(lastName)}`,
      { headers: { "X-API-KEY": NAMSOR_API_KEY, Accept: "application/json" } }
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data.probabilityCalibrated !== undefined && data.probabilityCalibrated < 0.3) {
      return "This doesn't look like a real person's name";
    }
    return null;
  } catch {
    return null;
  }
};

/** Social handle / URL validator — mirrors Step3Socials logic */
const validateSocialFormat = (name, value) => {
  if (!value || value.trim() === "") return null;
  if (name === "instagram" || name === "twitter") {
    const handle = value.trim().replace(/^@/, "");
    if (!/^[\w.]{1,50}$/.test(handle))
      return "Enter a valid handle (e.g. @yourname)";
    if (/(.)\1{3,}/.test(handle))
      return "This doesn't look like a real handle";
    const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    for (const row of rows) {
      for (let i = 0; i <= row.length - 4; i++) {
        if (handle.toLowerCase().includes(row.slice(i, i + 4)))
          return "This doesn't look like a real handle";
      }
    }
    const letters = handle.replace(/[^a-z]/gi, "");
    if (letters.length >= 5) {
      const vowels = (letters.match(/[aeiou]/gi) || []).length;
      if (vowels / letters.length < 0.15)
        return "This doesn't look like a real handle";
    }
  }
  if (name === "behance" || name === "portfolio") {
    try {
      new URL(value.trim());
      return null;
    } catch {
      return "Enter a valid URL (e.g. https://yoursite.com)";
    }
  }
  return null;
};

/** Password strength rules (Account tab) */
const validatePassword = (password) => {
  if (!password) return "New password is required";
  if (password.length < 8) return "Must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Must include at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Must include at least one lowercase letter";
  if (!/[0-9]/.test(password)) return "Must include at least one number";
  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "studio",  label: "Studio"  },
  { id: "socials", label: "Socials" },
  { id: "account", label: "Account" },
];

const MEDIUMS = [
  "Ink", "Pencil", "Watercolor", "Digital",
  "Oil Paint", "Charcoal", "Acrylic", "Procreate", "Markers", "Pastels",
];

const COLOR_PRESETS = [
  "#6366F1", "#8B5CF6", "#EC4899", "#EF4444",
  "#F59E0B", "#10B981", "#3B82F6", "#0EA5E9",
  "#14B8A6", "#84CC16", "#F97316", "#0F172A",
];

const ART_STYLES = [
  "Abstract", "Realism", "Surrealism", "Impressionism",
  "Minimalism", "Pop Art", "Concept Art", "Illustration",
  "Photography", "Mixed Media", "Urban Sketching", "Portraiture",
];

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const labelClass =
  "block text-[12px] font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wide";

const inputBase = (hasError) =>
  `w-full border-2 rounded-xl px-4 py-3 text-[13px] outline-none transition-all bg-white font-poppins
  ${hasError
    ? "border-red-400 text-red-700 placeholder:text-red-300"
    : "border-[#E2E8F0] text-[#0F172A] placeholder:text-[#9DAABB] focus:border-[#6366F1] hover:border-[#A1A3FE]"
  }`;

const FieldError = ({ msg }) =>
  msg ? <p className="text-[10px] text-red-500 font-bold ml-1 mt-1">{msg}</p> : null;

const Toggle = ({ checked, onChange, brand }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 flex-shrink-0"
    style={{ backgroundColor: checked ? brand : "#CBD5E1" }}
  >
    <div
      className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300
        ${checked ? "translate-x-5" : "translate-x-0"}`}
    />
  </button>
);

const SaveButton = ({ loading, brand, label = "Save Changes", disabled = false, onClick, type = "submit" }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={loading || disabled}
    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
    onMouseEnter={(e) => { if (!loading && !disabled) e.currentTarget.style.opacity = "0.88"; }}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
  >
    {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} strokeWidth={2.5} />}
    {loading ? "Saving..." : label}
  </button>
);

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Profile
// ─────────────────────────────────────────────────────────────────────────────
const ProfileTab = ({ data, brand, onSaved }) => {
  const avatarRef = useRef(null);
  const [form, setForm]         = useState(data);
  const [avatarPreview, setPreview] = useState(data.avatar_url);
  const [avatarFile, setFile]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [checking, setChecking] = useState(false);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: null }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // File size guard: 2 MB
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB");
      return;
    }
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDisplayNameBlur = async () => {
    const value = form.display_name?.trim() || "";
    if (!value) return;
    const spamErr = localSpamCheck(value, true);
    if (spamErr) {
      setErrors((p) => ({ ...p, display_name: spamErr }));
      return;
    }
    setChecking(true);
    const apiErr = await checkRealNameWithNamsor(value);
    setChecking(false);
    setErrors((p) => ({ ...p, display_name: apiErr || null }));
  };

  const handleUsernameBlur = () => {
    const value = form.username?.trim() || "";
    if (!value) return;
    if (!/^[a-zA-Z0-9_.]{3,30}$/.test(value)) {
      setErrors((p) => ({
        ...p,
        username: "3–30 chars: letters, numbers, underscores or dots only",
      }));
    }
  };

  const validate = () => {
    const e = {};
    if (!form.display_name?.trim()) {
      e.display_name = "Display name is required";
    } else {
      const spamErr = localSpamCheck(form.display_name.trim(), true);
      if (spamErr) e.display_name = spamErr;
    }
    if (!form.username?.trim()) {
      e.username = "Username is required";
    } else if (!/^[a-zA-Z0-9_.]{3,30}$/.test(form.username.trim())) {
      e.username = "3–30 chars: letters, numbers, underscores or dots only";
    }
    if (!form.bio?.trim()) {
      e.bio = "Bio is required";
    } else if (form.bio.trim().length < 10) {
      e.bio = "Bio must be at least 10 characters";
    } else if (form.bio.trim().length > 500) {
      e.bio = "Bio must be 500 characters or fewer";
    }
    // Carry forward any async error from Namsor
    if (!e.display_name && errors.display_name) {
      e.display_name = errors.display_name;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before saving");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      // Laravel ignores FormData on PUT — spoof via POST + _method field
      fd.append("_method",      "PUT");
      fd.append("display_name", form.display_name?.trim() || "");
      fd.append("username",     form.username?.trim()     || "");
      fd.append("bio",          form.bio?.trim()          || "");
      fd.append("location",     form.location?.trim()     || "");
      if (avatarFile) fd.append("avatar", avatarFile);

      // POST so Laravel actually parses the multipart body
      const res = await axiosInstance.post("/artist/settings/profile", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile updated!");
      onSaved(res.data.user);
    } catch (err) {
      if (err.response?.status === 422) {
        const serverErrors = err.response.data.errors || {};
        const mapped = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setErrors((p) => ({ ...p, ...mapped }));
        toast.error("Please fix the highlighted fields");
      } else {
        toast.error(err.response?.data?.message || "Failed to update profile");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>

      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 border-2 border-gray-200">
            {avatarPreview
              ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-400">
                  {form.display_name?.[0]?.toUpperCase() ?? "?"}
                </div>
            }
          </div>
          <button
            type="button"
            onClick={() => avatarRef.current.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
            style={{ backgroundColor: brand }}
          >
            <Camera size={12} className="text-white" />
          </button>
          <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
        </div>
        <div>
          <p className="font-bold text-[#0F172A] text-[14px]">{form.display_name || "Your Name"}</p>
          <p className="text-[#8895A6] text-[12px]">@{form.username}</p>
          <button
            type="button"
            onClick={() => avatarRef.current.click()}
            className="text-[11px] font-semibold mt-1 transition-colors"
            style={{ color: brand }}
          >
            Change photo · JPG or PNG, max 2 MB
          </button>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Display Name + Username */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Display Name</label>
          <div className="relative">
            <input
              value={form.display_name || ""}
              onChange={(e) => set("display_name", e.target.value)}
              onBlur={handleDisplayNameBlur}
              placeholder="Sara Ahmed"
              className={inputBase(errors.display_name)}
            />
            {checking && (
              <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6366F1] animate-spin" />
            )}
          </div>
          <FieldError msg={errors.display_name} />
        </div>
        <div>
          <label className={labelClass}>Username</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9DAABB] text-[13px]">@</span>
            <input
              value={form.username || ""}
              onChange={(e) => set("username", e.target.value.toLowerCase().replace(/\s/g, ""))}
              onBlur={handleUsernameBlur}
              placeholder="yourhandle"
              className={`${inputBase(errors.username)} pl-8`}
            />
          </div>
          <FieldError msg={errors.username} />
        </div>
      </div>

      {/* Location */}
      <div>
        <label className={labelClass}>Location</label>
        <input
          value={form.location || ""}
          onChange={(e) => set("location", e.target.value)}
          placeholder="e.g. Marrakech, Morocco"
          className={inputBase(false)}
          list="settings-region-list"
        />
        <datalist id="settings-region-list">
          {["Tanger-Tetouan-Al Hoceima", "Casablanca-Settat", "Marrakech-Safi",
            "Rabat-Salé-Kénitra", "Fès-Meknès", "Souss-Massa"].map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
      </div>

      {/* Bio */}
      <div>
        <label className={labelClass}>Bio</label>
        <textarea
          value={form.bio || ""}
          onChange={(e) => set("bio", e.target.value)}
          placeholder="Tell collectors about yourself..."
          rows={3}
          maxLength={500}
          className={`${inputBase(errors.bio)} resize-none`}
        />
        <div className="flex items-center justify-between mt-1">
          <FieldError msg={errors.bio} />
          <p className={`text-[11px] ml-auto ${(form.bio || "").length > 480 ? "text-red-400" : "text-[#9DAABB]"}`}>
            {(form.bio || "").length}/500
          </p>
        </div>
      </div>

      {/* Account info (read-only) */}
      <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-[12px] font-semibold text-[#0F172A]">{data.email}</p>
          <p className="text-[11px] text-[#8895A6] mt-0.5">
            {data.is_verified ? "✓ Verified" : "Not verified"} ·
            <span className="capitalize ml-1 font-semibold" style={{ color: brand }}>
              {data.account_plan} plan
            </span>
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <SaveButton loading={loading || checking} brand={brand} disabled={checking} />
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Studio
// ─────────────────────────────────────────────────────────────────────────────
const StudioTab = ({ data, brand, onBrandChange, onSaved }) => {
  const [form, setForm]     = useState({ ...data, mediums: data.mediums || [] });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: null }));
  };

  const toggleMedium = (m) => {
    set("mediums", form.mediums.includes(m)
      ? form.mediums.filter((x) => x !== m)
      : [...form.mediums, m]
    );
  };

  const handleStudioNameBlur = () => {
    const value = form.studio_name?.trim() || "";
    if (!value) return;
    const spamErr = localSpamCheck(value, false);
    if (spamErr) setErrors((p) => ({ ...p, studio_name: spamErr }));
  };

  const handleBrandColorChange = (hex) => {
    // Validate hex color format
    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex) || hex.length < 7) {
      set("brand_color", hex);
      if (/^#([0-9A-Fa-f]{6})$/.test(hex)) {
        onBrandChange(hex);
        setErrors((p) => ({ ...p, brand_color: null }));
      }
    }
  };

  const validate = () => {
    const e = {};
    if (!form.studio_name?.trim()) {
      e.studio_name = "Studio name is required";
    } else {
      const spamErr = localSpamCheck(form.studio_name.trim(), false);
      if (spamErr) e.studio_name = spamErr;
    }
    if (form.brand_color && !/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(form.brand_color)) {
      e.brand_color = "Enter a valid hex color (e.g. #6366F1)";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before saving");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/studio", {
        studio_name: form.studio_name.trim(),
        brand_color: form.brand_color,
        art_style:   form.art_style,
        mediums:     form.mediums,
      });
      toast.success("Studio settings updated!");
      onBrandChange(form.brand_color);
      onSaved(form);
    } catch (err) {
      if (err.response?.status === 422) {
        const serverErrors = err.response.data.errors || {};
        const mapped = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setErrors((p) => ({ ...p, ...mapped }));
        toast.error("Please fix the highlighted fields");
      } else {
        toast.error(err.response?.data?.message || "Failed to update studio");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>

      {/* Studio Name */}
      <div>
        <label className={labelClass}>Studio Name</label>
        <input
          value={form.studio_name || ""}
          onChange={(e) => set("studio_name", e.target.value)}
          onBlur={handleStudioNameBlur}
          placeholder="e.g. Moonlit Gallery"
          className={inputBase(errors.studio_name)}
        />
        <FieldError msg={errors.studio_name} />
      </div>

      {/* Brand Color */}
      <div>
        <label className={labelClass}>Brand Color</label>
        <p className="text-[11px] text-[#8895A6] mb-3">
          Personalizes your entire studio — buttons, active states, highlights.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {COLOR_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => { set("brand_color", color); onBrandChange(color); }}
              className="w-8 h-8 rounded-xl transition-all border-2"
              style={{
                backgroundColor: color,
                borderColor: form.brand_color === color ? "#0F172A" : "transparent",
                transform: form.brand_color === color ? "scale(1.15)" : "scale(1)",
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={form.brand_color || "#6366F1"}
            onChange={(e) => { set("brand_color", e.target.value); onBrandChange(e.target.value); }}
            className="w-12 h-10 rounded-xl border-2 border-[#E2E8F0] cursor-pointer"
          />
          <div className="flex flex-col flex-1">
            <input
              type="text"
              value={form.brand_color || ""}
              onChange={(e) => handleBrandColorChange(e.target.value)}
              placeholder="#6366F1"
              maxLength={7}
              className={`${inputBase(errors.brand_color)} w-36`}
            />
            <FieldError msg={errors.brand_color} />
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-[12px] font-bold flex-shrink-0"
            style={{ backgroundColor: /^#[0-9A-Fa-f]{6}$/.test(form.brand_color) ? form.brand_color : "#6366F1" }}
          >
            Preview
          </div>
        </div>
      </div>

      {/* Art Style */}
      <div>
        <label className={labelClass}>Art Style</label>
        <select
          value={form.art_style || ""}
          onChange={(e) => set("art_style", e.target.value)}
          className={`${inputBase(false)} appearance-none`}
        >
          <option value="">Select a style...</option>
          {ART_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Mediums */}
      <div>
        <label className={labelClass}>Preferred Mediums</label>
        <div className="flex flex-wrap gap-2">
          {MEDIUMS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => toggleMedium(m)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-semibold border-2 transition-all"
              style={
                form.mediums.includes(m)
                  ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                  : { backgroundColor: "#fff", color: "#8895A6", borderColor: "#E5E7EB" }
              }
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <SaveButton loading={loading} brand={brand} />
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Socials
// ─────────────────────────────────────────────────────────────────────────────
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.25 2.25h6.634l4.717 6.233 5.643-6.233zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
  </svg>
);

const SOCIAL_FIELDS = [
  {
    key: "instagram",
    label: "Instagram",
    placeholder: "@yourhandle",
    Icon: ({ className }) => <Instagram size={18} className={className} />,
  },
  {
    key: "twitter",
    label: "X / Twitter",
    placeholder: "@yourhandle",
    Icon: ({ className }) => <span className={className}><XIcon /></span>,
  },
  {
    key: "behance",
    label: "Behance Portfolio",
    placeholder: "https://behance.net/username",
    Icon: ({ className }) => <PenTool size={18} className={className} />,
  },
  {
    key: "portfolio",
    label: "Personal Portfolio",
    placeholder: "https://yourwebsite.com",
    Icon: ({ className }) => <Globe size={18} className={className} />,
  },
];

const SocialsTab = ({ data, brand, onSaved }) => {
  const [form, setForm]       = useState(data);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: null }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const err = validateSocialFormat(name, value);
    setErrors((p) => ({ ...p, [name]: err }));
  };

  const validate = () => {
    const e = {};
    ["instagram", "twitter", "behance", "portfolio"].forEach((field) => {
      const err = validateSocialFormat(field, form[field]);
      if (err) e[field] = err;
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the invalid social links");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/socials", form);
      toast.success("Social links updated!");
      onSaved(form);
    } catch (err) {
      if (err.response?.status === 422) {
        const serverErrors = err.response.data.errors || {};
        const mapped = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setErrors((p) => ({ ...p, ...mapped }));
        toast.error("Please fix the highlighted fields");
      } else {
        toast.error(err.response?.data?.message || "Failed to update socials");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>

      <p className="text-[11px] text-[#8895A6]">
        All fields are optional — but must be valid if filled in.
      </p>

      {SOCIAL_FIELDS.map(({ key, label, placeholder, Icon }) => {
        const hasError = !!errors[key];
        const wrapperCls = `flex items-center gap-3 border-2 rounded-xl px-4 py-2.5 transition-all group cursor-text
          ${hasError
            ? "border-red-500 bg-red-50 focus-within:border-red-600"
            : "border-[#E2E8F0] bg-white hover:border-[#A1A3FE] focus-within:border-[#6366F1]"
          }`;
        const iconCls = `${hasError ? "text-red-400" : "text-[#9DAABB] group-focus-within:text-[#6366F1]"} transition-colors flex-shrink-0`;
        const dividerCls = `w-[1px] h-4 ${hasError ? "bg-red-200" : "bg-[#E2E8F0]"}`;
        const inpCls = `text-[13px] outline-none w-full placeholder:text-[#9DAABB] cursor-text bg-transparent
          ${hasError ? "text-red-700" : "text-[#0F172A]"}`;

        return (
          <div key={key}>
            <label className={labelClass}>{label}</label>
            <div className={wrapperCls}>
              <Icon className={iconCls} />
              <div className={dividerCls} />
              <input
                name={key}
                type="text"
                value={form[key] || ""}
                placeholder={placeholder}
                className={inpCls}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </div>
            <FieldError msg={errors[key]} />
          </div>
        );
      })}

      {/* Public Visibility Toggle */}
      <div className="flex items-center justify-between p-4 border-2 border-[#E2E8F0] rounded-xl">
        <div>
          <p className="font-semibold text-[#0F172A] text-[13px]">Public Visibility</p>
          <p className="text-[11px] text-[#8895A6] mt-0.5">
            Show social links on your public studio profile
          </p>
        </div>
        <Toggle
          checked={form.isPublic ?? true}
          onChange={(v) => setForm((p) => ({ ...p, isPublic: v }))}
          brand={brand}
        />
      </div>

      <div className="flex justify-end">
        <SaveButton loading={loading} brand={brand} />
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Account — PasswordField lives HERE, outside AccountTab.
//
// WHY: Defining a component inside another component means React creates a
// brand-new component type on every render. When state changes (e.g. typing),
// React sees a "new" PasswordField, unmounts the old one, mounts the fresh one,
// and the input loses focus. Moving it outside fixes this permanently.
// ─────────────────────────────────────────────────────────────────────────────

const PasswordField = ({ field, label, showKey, form, errors, showPass, onToggleShow, onChange }) => (
  <div>
    <label className={labelClass}>{label}</label>
    <div className="relative">
      <input
        type={showPass[showKey] ? "text" : "password"}
        value={form[field]}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder="••••••••"
        className={`${inputBase(errors[field])} pr-12`}
      />
      <button
        type="button"
        onClick={() => onToggleShow(showKey)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9DAABB] hover:text-[#0F172A] transition-colors"
      >
        {showPass[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
    <FieldError msg={errors[field]} />
  </div>
);

const AccountTab = ({ data, brand, storage, payout, onPayoutSaved }) => {
  const navigate = useNavigate();
  const [form, setForm]       = useState({
    current_password: "", password: "", password_confirmation: "",
  });
  const [payoutEmail, setPayoutEmail] = useState(payout?.payout_email || "");
  const [payoutLoading, setPayoutLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: null }));
  };

  const toggleShow = (key) => setShowPass((p) => ({ ...p, [key]: !p[key] }));

  useEffect(() => {
    setPayoutEmail(payout?.payout_email || "");
  }, [payout?.payout_email]);

  const handleSavePayout = async () => {
    if (!payoutEmail.trim()) {
      toast.error("Payout email is required");
      return;
    }
    setPayoutLoading(true);
    try {
      const res = await axiosInstance.put("/artist/settings/payout", { payout_email: payoutEmail.trim() });
      toast.success("Payout email saved");
      onPayoutSaved?.(res.data.payout_email);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save payout email");
    } finally {
      setPayoutLoading(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.current_password) {
      e.current_password = "Current password is required";
    }
    const newPassErr = validatePassword(form.password);
    if (newPassErr) e.password = newPassErr;

    if (!form.password_confirmation) {
      e.password_confirmation = "Please confirm your new password";
    } else if (form.password !== form.password_confirmation) {
      e.password_confirmation = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before saving");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/password", form);
      toast.success("Password changed successfully!");
      setForm({ current_password: "", password: "", password_confirmation: "" });
      setErrors({});
    } catch (err) {
      if (err.response?.status === 422) {
        const serverErrors = err.response.data.errors || {};
        const mapped = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setErrors((p) => ({ ...p, ...mapped }));
        toast.error("Please fix the highlighted fields");
      } else {
        const msg = err.response?.data?.errors?.current_password?.[0]
          || err.response?.data?.message
          || "Failed to change password";
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  /** Password strength meter */
  const getStrength = (pw) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8)         score++;
    if (/[A-Z]/.test(pw))       score++;
    if (/[a-z]/.test(pw))       score++;
    if (/[0-9]/.test(pw))       score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0–5
  };

  const strength = getStrength(form.password);
  const strengthLabel = ["", "Very Weak", "Weak", "Fair", "Strong", "Very Strong"][strength];
  const strengthColor = ["", "#EF4444", "#F59E0B", "#F59E0B", "#10B981", "#10B981"][strength];

  return (
    <div className="space-y-8">

      {/* Account info */}
      <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
        <h4 className="font-bold text-[#0F172A] text-[14px]">Account Info</h4>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-[#8895A6]">Email</p>
            <p className="text-[13px] font-semibold text-[#0F172A]">{data.email}</p>
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full
              ${data.is_verified ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"}`}
          >
            {data.is_verified ? "✓ Verified" : "Unverified"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-[#8895A6]">Plan</p>
            <p className="text-[13px] font-semibold capitalize text-[#0F172A]">{data.account_plan}</p>
          </div>
          {data.account_plan === "free" && (
            <button
              type="button"
              onClick={() => navigate("/artist/pro")}
              className="text-[11px] font-bold px-3 py-1.5 rounded-xl text-white transition-all hover:opacity-90"
              style={{ backgroundColor: brand }}
            >
              Upgrade to Premium
            </button>
          )}
        </div>
      </div>

      {/* Payout */}
      <div className="bg-gray-50 rounded-2xl p-5 space-y-4">
        <div>
          <h4 className="font-bold text-[#0F172A] text-[14px]">Payout settings</h4>
          <p className="text-[12px] text-[#8895A6] mt-1 leading-relaxed">
            Wallet balance: <span className="font-bold text-[#0F172A]">{formatCurrency(payout?.balance ?? 0)}</span>.
            We send withdrawals to this email after you request a payout from Sales.
          </p>
        </div>
        <div>
          <label className={labelClass}>Payout email</label>
          <input
            type="email"
            value={payoutEmail}
            onChange={(e) => setPayoutEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputBase()}
          />
          <p className="text-[11px] text-[#94A3B8] mt-1.5">
            Use PayPal, bank transfer email, or whichever account you receive payments on.
          </p>
        </div>
        <div className="flex justify-end">
          <SaveButton loading={payoutLoading} brand={brand} label="Save payout email" type="button" onClick={handleSavePayout} />
        </div>
      </div>

      {/* Storage */}
      {storage && (
        <div className="bg-gray-50 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-[#0F172A] text-[14px]">Storage</h4>
            <p className="text-[12px] text-[#8895A6]">
              {storage.used_gb} GB / {storage.limit_gb} GB
            </p>
          </div>
          <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(storage.percent, 100)}%`,
                backgroundColor: storage.percent > 80 ? "#EF4444" : brand,
              }}
            />
          </div>
          <p className="text-[11px] text-[#8895A6] mt-2">{storage.percent}% used</p>
        </div>
      )}

      {/* Change Password */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <h4 className="font-bold text-[#0F172A] text-[14px]">Change Password</h4>

        <PasswordField field="current_password" label="Current Password" showKey="current"
          form={form} errors={errors} showPass={showPass} onToggleShow={toggleShow} onChange={set} />
        <PasswordField field="password" label="New Password" showKey="new"
          form={form} errors={errors} showPass={showPass} onToggleShow={toggleShow} onChange={set} />

        {/* Strength meter — appears as soon as user starts typing */}
        {form.password && (
          <div className="space-y-1.5 -mt-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-1.5 flex-1 rounded-full transition-all duration-300"
                  style={{ backgroundColor: i <= strength ? strengthColor : "#E2E8F0" }}
                />
              ))}
            </div>
            <p className="text-[11px] font-semibold" style={{ color: strengthColor }}>
              {strengthLabel}
            </p>
          </div>
        )}

        <PasswordField field="password_confirmation" label="Confirm New Password" showKey="confirm"
          form={form} errors={errors} showPass={showPass} onToggleShow={toggleShow} onChange={set} />

        <p className="text-[11px] text-[#8895A6]">
          Min 8 characters · Uppercase · Lowercase · Number
        </p>

        <div className="flex justify-end">
          <SaveButton loading={loading} brand={brand} label="Change Password" />
        </div>
      </form>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
const SettingsPage = ({ brand: initialBrand = "#6366F1", onBrandChange }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const user     = useSelector((state) => state.auth?.user);
  const brand    = user?.brand_color || initialBrand;

  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "profile");
  const [settings, setSettings]  = useState(null);
  const [loading, setLoading]    = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get("/artist/settings");
        setSettings(res.data);
      } catch {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin" style={{ color: brand }} />
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-3xl mx-auto w-full font-poppins">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6 md:mb-8">
        <button
          onClick={() => navigate("/artist/dashboard")}
          className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">
            Settings
          </h2>
          <p className="text-[#8895A6] text-[12px] mt-0.5 hidden sm:block">
            Manage your profile, studio and account
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-2xl mb-6 md:mb-8">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-2 rounded-xl text-[13px] font-semibold transition-all"
            style={
              activeTab === tab.id
                ? { backgroundColor: "#fff", color: brand, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }
                : { color: "#8895A6" }
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-7">
        {activeTab === "profile" && settings?.profile && (
          <ProfileTab
            data={settings.profile}
            brand={brand}
            onSaved={(updated) => {
              setSettings((p) => ({ ...p, profile: { ...p.profile, ...updated } }));
              dispatch(updateUser(updated));
            }}
          />
        )}
        {activeTab === "studio" && settings?.studio && (
          <StudioTab
            data={settings.studio}
            brand={brand}
            onBrandChange={onBrandChange}
            onSaved={(updated) => {
              setSettings((p) => ({ ...p, studio: { ...p.studio, ...updated } }));
              dispatch(updateUser(updated));
            }}
          />
        )}
        {activeTab === "socials" && settings?.socials && (
          <SocialsTab
            data={settings.socials}
            brand={brand}
            onSaved={(updated) => {
              setSettings((p) => ({ ...p, socials: updated }));
              dispatch(updateUser({ social_links: updated }));
            }}
          />
        )}
        {activeTab === "account" && settings?.profile && (
          <AccountTab
            data={settings.profile}
            brand={brand}
            storage={settings.storage}
            payout={settings.payout}
            onPayoutSaved={(email) => {
              setSettings((p) => ({
                ...p,
                payout: { ...p.payout, payout_email: email },
              }));
            }}
          />
        )}
      </div>
    </main>
  );
};

export default SettingsPage;
