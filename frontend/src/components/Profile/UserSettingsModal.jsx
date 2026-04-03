import React, { useState, useEffect, useRef } from "react";
import { X, Camera, Loader2, Image as ImageIcon } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../../api/axios";
import { updateUser } from "../../features/authSlice";
import { getImageUrl } from "../../utils/imageUrl";
import toast from "react-hot-toast";

const UserSettingsModal = ({ isOpen, onClose }) => {
  const authUser = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({ display_name: "", bio: "" });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen && authUser) {
      setFormData({
        display_name: authUser.display_name || "",
        bio: authUser.bio || "",
      });
      setAvatarPreview(authUser.avatar_url ? getImageUrl(authUser.avatar_url) : null);
      setAvatarFile(null);
      setErrors({});
    }
  }, [isOpen, authUser]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: null }));
  };

  const handleAvatarChange = (e) => {
    if (e.target.files?.[0]) {
      setAvatarFile(e.target.files[0]);
      setAvatarPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const data = new FormData();
      data.append("display_name", formData.display_name);
      // Keep existing username and location — don't expose them here
      data.append("username", authUser.username);
      if (authUser.location) data.append("location", authUser.location);
      if (formData.bio) data.append("bio", formData.bio);
      if (avatarFile) data.append("avatar", avatarFile);
      data.append("_method", "PUT");

      const response = await axiosInstance.post("/artist/settings/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      dispatch(updateUser(response.data.user));
      toast.success("Profile updated!");
      window.location.reload();
      onClose();
    } catch (error) {
      if (error.response?.data?.errors) setErrors(error.response.data.errors);
      else toast.error("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1050] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white shadow-2xl rounded-2xl overflow-hidden flex flex-col relative" style={{ maxHeight: "90vh" }}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-[17px] font-bold text-[#0F172A]">Edit Profile</h2>
            <p className="text-[12px] text-[#8895A6] mt-0.5">Update your photo, name or bio</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5">
          {/* Avatar */}
          <div className="flex flex-col items-center mb-7">
            <div
              className="relative w-20 h-20 rounded-full bg-gray-100 border-2 border-gray-200 overflow-hidden group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {avatarPreview ? (
                <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon size={28} />
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white" size={20} />
              </div>
            </div>
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleAvatarChange} />
            <p className="text-[11px] text-[#8895A6] mt-2">Click to change photo</p>
          </div>

          <div className="space-y-4">
            {/* Display Name */}
            <div>
              <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                Display Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="display_name"
                value={formData.display_name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-[13px] text-[#0F172A] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all"
                placeholder="Your name or alias"
              />
              {errors.display_name && <p className="text-[11px] text-red-500 mt-1">{errors.display_name[0]}</p>}
            </div>

            {/* Bio */}
            <div>
              <label className="block text-[12px] font-bold text-[#0F172A] mb-1.5">
                Bio <span className="text-[#8895A6] font-normal">(optional)</span>
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={3}
                maxLength={160}
                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-[13px] text-[#0F172A] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all resize-none"
                placeholder="A few words about yourself…"
              />
              <p className="text-[11px] text-[#8895A6] text-right mt-1">{formData.bio.length}/160</p>
            </div>
          </div>

          <div className="pt-6 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={loading}
              className="px-4 py-2 text-[13px] font-bold text-[#8895A6] hover:text-[#0F172A] hover:bg-gray-50 rounded-xl transition-all">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-5 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white text-[13px] font-bold rounded-xl transition-all disabled:opacity-70">
              {loading && <Loader2 size={14} className="animate-spin" />}
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserSettingsModal;
