import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { ArrowLeft, Camera, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

// ── Tabs ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "profile", label: "Profile"  },
  { id: "studio",  label: "Studio"   },
  { id: "socials", label: "Socials"  },
  { id: "account", label: "Account"  },
];

// ── Mediums available ─────────────────────────────────────────────────────────
const MEDIUMS = ["Ink", "Pencil", "Watercolor", "Digital", "Oil Paint", "Charcoal", "Acrylic", "Procreate", "Markers", "Pastels"];

// ── Color presets ─────────────────────────────────────────────────────────────
const COLOR_PRESETS = [
  "#6366F1", "#8B5CF6", "#EC4899", "#EF4444",
  "#F59E0B", "#10B981", "#3B82F6", "#0EA5E9",
  "#14B8A6", "#84CC16", "#F97316", "#0F172A",
];

// ── Shared input style ────────────────────────────────────────────────────────
const inputClass = (brand) =>
  `w-full border-2 border-[#E2E8F0] rounded-xl px-4 py-3 text-[13px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] bg-white font-poppins focus:border-[${brand}]`;

const labelClass = "block text-[12px] md:text-[13px] font-semibold text-[#0F172A] mb-1.5";

// ── Toggle ────────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, brand }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-11 h-6 rounded-full flex items-center p-1 transition-colors duration-300 flex-shrink-0"
    style={{ backgroundColor: checked ? brand : "#CBD5E1" }}
  >
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${checked ? "translate-x-5" : "translate-x-0"}`} />
  </button>
);

// ── Save button ───────────────────────────────────────────────────────────────
const SaveButton = ({ loading, brand, label = "Save Changes" }) => (
  <button
    type="submit"
    disabled={loading}
    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-[13px] transition-all disabled:opacity-60"
    style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
    onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
    onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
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
  const [form, setForm]             = useState(data);
  const [avatarPreview, setPreview] = useState(data.avatar_url);
  const [avatarFile, setFile]       = useState(null);
  const [loading, setLoading]       = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("display_name", form.display_name || "");
      fd.append("username",     form.username     || "");
      fd.append("bio",          form.bio          || "");
      fd.append("location",     form.location     || "");
      if (avatarFile) fd.append("avatar", avatarFile);

      const res = await axiosInstance.put("/artist/settings/profile", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile updated!");
      onSaved(res.data.user);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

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
            Change photo
          </button>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Display Name</label>
          <input value={form.display_name || ""} onChange={(e) => set("display_name", e.target.value)} placeholder="Your public name" className={inputClass(brand)} />
        </div>
        <div>
          <label className={labelClass}>Username</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9DAABB] text-[13px]">@</span>
            <input value={form.username || ""} onChange={(e) => set("username", e.target.value)} placeholder="yourhandle" className={`${inputClass(brand)} pl-8`} />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Location</label>
        <input value={form.location || ""} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Marrakech, Morocco" className={inputClass(brand)} />
      </div>

      <div>
        <label className={labelClass}>Bio</label>
        <textarea
          value={form.bio || ""}
          onChange={(e) => set("bio", e.target.value)}
          placeholder="Tell collectors about yourself..."
          rows={3}
          maxLength={500}
          className={`${inputClass(brand)} resize-none`}
        />
        <p className="text-[11px] text-[#9DAABB] mt-1 text-right">{(form.bio || "").length}/500</p>
      </div>

      {/* Account info (read-only) */}
      <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-[12px] font-semibold text-[#0F172A]">{data.email}</p>
          <p className="text-[11px] text-[#8895A6] mt-0.5">
            {data.is_verified ? "Verified" : "Not verified"} ·
            <span className="capitalize ml-1 font-semibold" style={{ color: brand }}>{data.account_plan} plan</span>
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <SaveButton loading={loading} brand={brand} />
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Studio
// ─────────────────────────────────────────────────────────────────────────────
const StudioTab = ({ data, brand, onBrandChange, onSaved }) => {
  const [form, setForm]   = useState(data);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const toggleMedium = (m) => {
    set("mediums", form.mediums.includes(m)
      ? form.mediums.filter((x) => x !== m)
      : [...form.mediums, m]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/studio", {
        studio_name: form.studio_name,
        brand_color: form.brand_color,
        art_style:   form.art_style,
        mediums:     form.mediums,
      });
      toast.success("Studio settings updated!");
      onBrandChange(form.brand_color);
      onSaved(form);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update studio");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Studio name */}
      <div>
        <label className={labelClass}>Studio Name</label>
        <input value={form.studio_name || ""} onChange={(e) => set("studio_name", e.target.value)} placeholder="e.g. Sara's Art Studio" className={inputClass(brand)} />
      </div>

      {/* Brand color */}
      <div>
        <label className={labelClass}>Brand Color</label>
        <p className="text-[11px] text-[#8895A6] mb-3">
          This color personalizes your entire studio — buttons, active states, highlights.
        </p>

        {/* Color presets */}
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

        {/* Custom color input */}
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={form.brand_color}
            onChange={(e) => { set("brand_color", e.target.value); onBrandChange(e.target.value); }}
            className="w-12 h-10 rounded-xl border-2 border-[#E2E8F0] cursor-pointer"
          />
          <input
            type="text"
            value={form.brand_color}
            onChange={(e) => { set("brand_color", e.target.value); onBrandChange(e.target.value); }}
            placeholder="#6366F1"
            className={`${inputClass(brand)} w-36`}
          />
          {/* Live preview */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-[12px] font-bold" style={{ backgroundColor: form.brand_color }}>
            Preview
          </div>
        </div>
      </div>

      {/* Art style */}
      <div>
        <label className={labelClass}>Art Style</label>
        <input value={form.art_style || ""} onChange={(e) => set("art_style", e.target.value)} placeholder="e.g. Urban Sketching, Illustration" className={inputClass(brand)} />
      </div>

      {/* Mediums */}
      <div>
        <label className={labelClass}>Mediums</label>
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
const SocialsTab = ({ data, brand, onSaved }) => {
  const [form, setForm]   = useState(data);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/socials", form);
      toast.success("Social links updated!");
      onSaved(form);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update socials");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "instagram", label: "Instagram",         placeholder: "@yourhandle"            },
    { key: "twitter",   label: "X / Twitter",       placeholder: "@yourhandle"            },
    { key: "behance",   label: "Behance",            placeholder: "https://behance.net/you" },
    { key: "portfolio", label: "Personal Portfolio", placeholder: "https://yoursite.com"   },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {fields.map(({ key, label, placeholder }) => (
        <div key={key}>
          <label className={labelClass}>{label}</label>
          <input
            value={form[key] || ""}
            onChange={(e) => set(key, e.target.value)}
            placeholder={placeholder}
            className={inputClass(brand)}
          />
        </div>
      ))}

      {/* Public visibility */}
      <div className="flex items-center justify-between p-4 border-2 border-[#E2E8F0] rounded-xl">
        <div>
          <p className="font-semibold text-[#0F172A] text-[13px]">Public Visibility</p>
          <p className="text-[11px] text-[#8895A6] mt-0.5">Show social links on your public profile</p>
        </div>
        <Toggle checked={form.isPublic ?? true} onChange={(v) => set("isPublic", v)} brand={brand} />
      </div>

      <div className="flex justify-end">
        <SaveButton loading={loading} brand={brand} />
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB: Account
// ─────────────────────────────────────────────────────────────────────────────
const AccountTab = ({ data, brand, storage }) => {
  const [form, setForm]     = useState({ current_password: "", password: "", password_confirmation: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.put("/artist/settings/password", form);
      toast.success("Password changed successfully!");
      setForm({ current_password: "", password: "", password_confirmation: "" });
    } catch (err) {
      const msg = err.response?.data?.errors?.current_password?.[0]
        || err.response?.data?.message
        || "Failed to change password";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const PasswordField = ({ field, label, showKey }) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type={showPass[showKey] ? "text" : "password"}
          value={form[field]}
          onChange={(e) => set(field, e.target.value)}
          placeholder="••••••••"
          className={`${inputClass(brand)} pr-12`}
        />
        <button
          type="button"
          onClick={() => setShowPass((p) => ({ ...p, [showKey]: !p[showKey] }))}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9DAABB] hover:text-[#0F172A] transition-colors"
        >
          {showPass[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  );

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
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${data.is_verified ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"}`}>
            {data.is_verified ? "Verified" : "Unverified"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-[#8895A6]">Plan</p>
            <p className="text-[13px] font-semibold capitalize text-[#0F172A]">{data.account_plan}</p>
          </div>
          {data.account_plan === "free" && (
            <button
              className="text-[11px] font-bold px-3 py-1.5 rounded-xl text-white transition-all"
              style={{ backgroundColor: brand }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              Upgrade to Premium
            </button>
          )}
        </div>
      </div>

      {/* Storage */}
      {storage && (
        <div className="bg-gray-50 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-[#0F172A] text-[14px]">Storage</h4>
            <p className="text-[12px] text-[#8895A6]">{storage.used_gb} GB / {storage.limit_gb} GB</p>
          </div>
          <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${storage.percent}%`, backgroundColor: storage.percent > 80 ? "#EF4444" : brand }}
            />
          </div>
          <p className="text-[11px] text-[#8895A6] mt-2">{storage.percent}% used</p>
        </div>
      )}

      {/* Change password */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <h4 className="font-bold text-[#0F172A] text-[14px]">Change Password</h4>
        <PasswordField field="current_password" label="Current Password" showKey="current" />
        <PasswordField field="password"         label="New Password"     showKey="new"     />
        <PasswordField field="password_confirmation" label="Confirm New Password" showKey="confirm" />
        <p className="text-[11px] text-[#8895A6]">
          Min 8 characters, must include uppercase, lowercase and a number.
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
  const navigate  = useNavigate();
  const user      = useSelector((state) => state.auth?.user);
  const brand     = user?.brand_color || initialBrand;

  const [activeTab, setActiveTab] = useState("profile");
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
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-3xl mx-auto w-full">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6 md:mb-8">
        <button
          onClick={() => navigate("/artist/dashboard")}
          className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] hover:text-[#0F172A] hover:border-gray-300 transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">Settings</h2>
          <p className="text-[#8895A6] text-[12px] mt-0.5 hidden sm:block">Manage your profile, studio and account</p>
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

      {/* Tab content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-7">
        {activeTab === "profile" && settings?.profile && (
          <ProfileTab
            data={settings.profile}
            brand={brand}
            onSaved={(updated) => setSettings((p) => ({ ...p, profile: { ...p.profile, ...updated } }))}
          />
        )}
        {activeTab === "studio" && settings?.studio && (
          <StudioTab
            data={settings.studio}
            brand={brand}
            onBrandChange={onBrandChange}
            onSaved={(updated) => setSettings((p) => ({ ...p, studio: { ...p.studio, ...updated } }))}
          />
        )}
        {activeTab === "socials" && settings?.socials && (
          <SocialsTab
            data={settings.socials}
            brand={brand}
            onSaved={(updated) => setSettings((p) => ({ ...p, socials: updated }))}
          />
        )}
        {activeTab === "account" && settings?.profile && (
          <AccountTab
            data={settings.profile}
            brand={brand}
            storage={settings.storage}
          />
        )}
      </div>
    </main>
  );
};

export default SettingsPage;
