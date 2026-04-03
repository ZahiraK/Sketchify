import React from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Star,
  Heart,
  MessageCircle,
  CheckCircle,
  Loader2,
  Instagram,
  Twitter,
  Globe,
  ExternalLink,
} from "lucide-react";
import { getImageUrl } from "../../utils/imageUrl";
import { useChat } from "../../contexts/ChatContext";
import UserListModal from "./UserListModal";
import UserSettingsModal from "./UserSettingsModal";

const ProfileHeader = ({
  profile,
  following,
  followLoading,
  onFollow,
  authUser,
  brand,
}) => {
  const navigate = useNavigate();
  const { startConversation } = useChat();
  const [listModalState, setListModalState] = React.useState({ isOpen: false, tab: "followers" });
  const [isSettingsModalOpen, setIsSettingsModalOpen] = React.useState(false);

  const handleMessage = () => {
    if (!authUser) {
      navigate("/auth");
      return;
    }
    startConversation(profile.id);
  };

  // social_links comes from the API already filtered:
  //   - empty object  → profile owner set visibility to Private
  //   - populated     → public (or viewer is the owner)
  // The `isPublic` flag is stripped server-side, so we never receive it here.
  // We simply check whether there are any non-empty link values to show the row.
  const socials = profile.social_links ?? {};
  const hasSocials = Object.values(socials).some((v) => v && v !== "");

  return (
    <div className="flex flex-col items-center text-center mb-8 md:mb-10">

      {/* ── Avatar ──────────────────────────────────────────────────────── */}
      <div className="relative mb-4">
        <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-white shadow-xl">
          {profile.avatar_url ? (
            <img
              src={getImageUrl(profile.avatar_url)}
              alt={profile.display_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-3xl font-bold"
              style={{ backgroundColor: brand }}
            >
              {profile.display_name?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        {profile.is_verified && profile.account_plan === "premium" && (
          <div className="absolute bottom-1 right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
            <CheckCircle size={16} style={{ color: brand }} />
          </div>
        )}
      </div>

      {/* ── Name + Art style / Username ──────────────────────────────── */}
      <h1 className="text-[22px] md:text-[28px] font-bold text-[#0F172A] tracking-tight mb-1">
        {profile.display_name}
      </h1>
      {profile.is_artist ? (
        profile.art_style && (
          <p className="text-[13px] font-semibold mb-2" style={{ color: brand }}>
            {profile.art_style}
          </p>
        )
      ) : (
        <p className="text-[13px] font-medium mb-2" style={{ color: brand }}>
          @{profile.username}
        </p>
      )}

      {/* ── Bio ─────────────────────────────────────────────────────────── */}
      {profile.bio && (
        <p className="text-[#8895A6] text-[13px] md:text-[14px] max-w-md leading-relaxed mb-2">
          {profile.bio}
        </p>
      )}

      {/* ── Location ────────────────────────────────────────────────────── */}
      {profile.location && (
        <div className="flex items-center gap-1.5 text-[#8895A6] text-[12px] mb-4">
          <MapPin size={12} />
          <span>{profile.location}</span>
        </div>
      )}

      {/* ── Social Links ────────────────────────────────────────────────── */}
      {/* Only rendered when the API returned non-empty links.              */}
      {/* If the artist set visibility to Private, the API returns {}       */}
      {/* and this block is completely hidden for other viewers.            */}
      {hasSocials && (
        <div className="flex items-center gap-3 mt-1 mb-4">
          {socials.instagram && (
            <a
              href={`https://instagram.com/${socials.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Instagram"
            >
              <Instagram size={15} className="text-[#8895A6]" />
            </a>
          )}
          {socials.twitter && (
            <a
              href={`https://twitter.com/${socials.twitter.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="X / Twitter"
            >
              <Twitter size={15} className="text-[#8895A6]" />
            </a>
          )}
          {socials.portfolio && (
            <a
              href={socials.portfolio}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Personal portfolio"
            >
              <Globe size={15} className="text-[#8895A6]" />
            </a>
          )}
          {socials.behance && (
            <a
              href={socials.behance}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Behance"
            >
              <ExternalLink size={15} className="text-[#8895A6]" />
            </a>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        {profile.is_own_profile ? (
          <button
            onClick={() => authUser?.is_artist ? navigate("/artist/settings") : setIsSettingsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-[13px] font-bold transition-all"
            style={{ borderColor: brand, color: brand }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = `${brand}10`)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "")}
          >
            Edit Profile
          </button>
        ) : (
          <>
            {/* Follow button */}
            <button
              onClick={onFollow}
              disabled={followLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all disabled:opacity-60"
              style={
                following
                  ? { backgroundColor: "#fff", color: brand, border: `2px solid ${brand}` }
                  : { backgroundColor: brand, color: "#fff", boxShadow: `0 4px 14px ${brand}40` }
              }
              onMouseEnter={(e) => { if (!following) e.currentTarget.style.opacity = "0.88"; }}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              {followLoading
                ? <Loader2 size={14} className="animate-spin" />
                : <Heart size={14} fill={following ? brand : "none"} />
              }
              {following ? "Following" : "Follow Artist"}
            </button>

            {/* Message button */}
            <button
              onClick={handleMessage}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 text-[13px] font-bold text-[#0F172A] transition-all hover:border-gray-300 hover:bg-gray-50"
            >
              <MessageCircle size={14} />
              Message
            </button>
          </>
        )}
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <div className="flex items-stretch justify-center gap-0 border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm mt-2">
        <div 
          className="flex flex-col items-center justify-center px-8 md:px-12 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setListModalState({ isOpen: true, tab: "followers" })}
        >
          <p className="text-[22px] md:text-[26px] font-bold text-[#0F172A] leading-tight group-hover:text-[#6366F1]">
            {profile.stats.followers}
          </p>
          <p className="text-[12px] text-[#8895A6] font-medium mt-0.5">Followers</p>
        </div>
        <div className="w-px bg-gray-100 my-3" />
        <div 
          className="flex flex-col items-center justify-center px-8 md:px-12 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setListModalState({ isOpen: true, tab: "following" })}
        >
          <p className="text-[22px] md:text-[26px] font-bold text-[#0F172A] leading-tight">
            {profile.stats.following || "0"}
          </p>
          <p className="text-[12px] text-[#8895A6] font-medium mt-0.5">Following</p>
        </div>
        <div className="w-px bg-gray-100 my-3" />
        <div className="flex flex-col items-center justify-center px-8 md:px-12 py-4">
          <p className="text-[22px] md:text-[26px] font-bold text-[#0F172A] leading-tight">
            {profile.stats.total_likes}
          </p>
          <p className="text-[12px] text-[#8895A6] font-medium mt-0.5">Likes</p>
        </div>
        {profile.stats.avg_rating && (
          <>
            <div className="w-px bg-gray-100 my-3" />
            <div className="flex flex-col items-center justify-center px-8 md:px-12 py-4">
              <p className="text-[22px] md:text-[26px] font-bold text-[#0F172A] leading-tight flex items-center gap-1">
                {profile.stats.avg_rating}
                <Star size={16} fill="#F59E0B" className="text-[#F59E0B]" />
              </p>
              <p className="text-[12px] text-[#8895A6] font-medium mt-0.5">Rating</p>
            </div>
          </>
        )}
      </div>

      <UserListModal
        isOpen={listModalState.isOpen}
        onClose={() => setListModalState((p) => ({ ...p, isOpen: false }))}
        username={profile.username}
        defaultTab={listModalState.tab}
        brand={brand}
      />

      <UserSettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
};

export default ProfileHeader;
