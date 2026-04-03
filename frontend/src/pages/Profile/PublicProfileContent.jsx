import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ChevronLeft, ChevronRight } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

import ProfileHeader from "../../components/Profile/ProfileHeader";
import SketchbookGrid from "../../components/Profile/SketchbookGrid";
import ReviewsTab from "../../components/Profile/ReviewsTab";
import ProfileSkeleton from "../../components/Profile/ProfileSkeleton";

/**
 * PublicProfileContent
 *
 * Pure content — no navbar, no shell.
 * Used by:
 *   1. PublicProfile.jsx          → /profile/:username        (standalone)
 *   2. ArtistStudio.jsx route     → /artist/profile/:username (inside studio)
 *   3. UserLanding route          → /user/profile/:username   (inside landing)
 *
 * Props:
 *   backTo  — where the back button goes (optional)
 *             e.g. "/artist/sketchbooks" or "/user"
 *   backLabel — label for back button (optional)
 */
const PublicProfileContent = ({ backTo, backLabel }) => {
  const { username } = useParams();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth?.user);

  const [profile, setProfile] = useState(null);
  const [sketchbooks, setSketchbooks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("sketchbooks");
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [page, setPage] = useState(1);

  const brand = profile?.brand_color || "#6366F1";

  // ── Scroll to top on mount ─────────────────────────────────────────────────
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [username]);

  // ── Fetch profile ──────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/profile/${username}`);
        setProfile(res.data);
        setFollowing(res.data.is_following);
      } catch (err) {
        if (err.response?.status === 404) {
          toast.error("Artist not found");
          navigate(backTo || "/");
        }
      } finally {
        setLoading(false);
      }
    };
    load();
    // Reset state when username changes (navigating between profiles)
    setActiveTab("sketchbooks");
    setPage(1);
    setSketchbooks([]);
    setReviews([]);
  }, [username]);

  // ── Fetch tab content ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      setContentLoading(true);
      // Don't clear arrays here — keep previous content visible
      // while loading to prevent page height jump
      try {
        if (activeTab === "reviews") {
          const res = await axiosInstance.get(`/profile/${username}/reviews`, {
            params: { page },
          });
          setReviews(res.data.data ?? []);
          setPagination({
            current_page: res.data.current_page,
            last_page: res.data.last_page,
          });
        } else {
          const res = await axiosInstance.get(`/profile/${username}/sketchbooks`, {
            params: { page, tab: activeTab },
          });
          setSketchbooks(res.data.data ?? []);
          setPagination({
            current_page: res.data.current_page,
            last_page: res.data.last_page,
          });
        }
      } catch {
        toast.error("Failed to load content");
      } finally {
        setContentLoading(false);
      }
    };
    load();
  }, [username, activeTab, page, profile]);

  // Reset page on tab change — don't clear arrays, skeleton handles the transition
  useEffect(() => { setPage(1); }, [activeTab]);

  // ── Follow toggle ──────────────────────────────────────────────────────────
  const handleFollow = async () => {
    if (!authUser) { navigate("/auth"); return; }
    setFollowLoading(true);
    try {
      const res = await axiosInstance.post(`/profile/${username}/follow`);
      setFollowing(res.data.is_following);
      setProfile((p) => ({
        ...p,
        stats: {
          ...p.stats,
          followers: res.data.followers,
          followers_count: res.data.followers_count,
        },
      }));
      toast.success(
        res.data.is_following
          ? `Following ${profile.display_name}`
          : `Unfollowed ${profile.display_name}`
      );
    } catch {
      toast.error("Failed to follow");
    } finally {
      setFollowLoading(false);
    }
  };

  // ── Tabs config ────────────────────────────────────────────────────────────
  const TABS = [
    {
      id: "sketchbooks",
      label: `Sketchbooks${profile ? ` (${profile.stats.sketchbooks})` : ""}`,
    },
    { id: "prints", label: "Individual Prints" },
    {
      id: "reviews",
      label: `Reviews${profile?.stats.avg_rating ? ` (${profile.stats.avg_rating} ★)` : ""}`,
    },
  ];

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) return <ProfileSkeleton />;
  if (!profile) return null;

  return (
    <div className="flex-1 bg-[#F8FAFC]" style={{ minHeight: "100vh" }}>
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10 w-full">

        {/* ── Back button — only shown when coming from a shell ─────────────── */}
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            className="flex items-center gap-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors mb-6"
          >
            <ChevronLeft size={16} />
            {backLabel || "Back"}
          </button>
        )}

        {/* ── Profile header ────────────────────────────────────────────────── */}
        <ProfileHeader
          profile={profile}
          following={following}
          followLoading={followLoading}
          onFollow={handleFollow}
          authUser={authUser}
          brand={brand}
        />

        {/* ── Tabs — sticky so they stay visible while scrolling ─────────── */}
        <div className="flex items-center border-b border-gray-200 mb-6 md:mb-8 gap-6 overflow-x-auto sticky top-[57px] md:top-[73px] bg-[#F8FAFC] z-10 py-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="pb-3 text-[13px] md:text-[14px] font-semibold whitespace-nowrap border-b-2 transition-all"
              style={
                activeTab === tab.id
                  ? { color: brand, borderBottomColor: brand }
                  : { color: "#8895A6", borderBottomColor: "transparent" }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab content — fixed min height prevents layout jump ────────── */}
        <div style={{ minHeight: "calc(100vh - 73px)", opacity: contentLoading ? 0.4 : 1, transition: "opacity 0.15s ease", pointerEvents: contentLoading ? "none" : "auto" }}>
          {/* Single render based on active tab — min-h-[70vh] on wrapper prevents shrink */}
          {activeTab === "reviews"
            ? <ReviewsTab reviews={reviews} />
            : <SketchbookGrid
              sketchbooks={sketchbooks}
              username={username}
              brand={brand}
              baseViewerPath={backTo?.startsWith("/artist") ? "/artist" : backTo?.startsWith("/user") ? "/user" : ""}
            />
          }

        </div>

        {/* ── Pagination ────────────────────────────────────────────────────── */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] disabled:opacity-40 transition-all"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: pagination.last_page }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === pagination.last_page || Math.abs(p - page) <= 1)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={"d" + i} className="text-[#8895A6] text-[13px] px-1">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className="w-9 h-9 flex items-center justify-center rounded-xl text-[13px] font-semibold border-2 transition-all"
                    style={
                      page === p
                        ? { backgroundColor: brand, color: "#fff", borderColor: brand }
                        : { color: "#8895A6", borderColor: "#E5E7EB" }
                    }
                    onMouseEnter={(e) => { if (page !== p) { e.currentTarget.style.borderColor = brand; e.currentTarget.style.color = brand; } }}
                    onMouseLeave={(e) => { if (page !== p) { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.color = "#8895A6"; } }}
                  >
                    {p}
                  </button>
                )
              )
            }

            <button
              onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
              disabled={page === pagination.last_page}
              className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-gray-200 text-[#8895A6] disabled:opacity-40 transition-all"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicProfileContent;
