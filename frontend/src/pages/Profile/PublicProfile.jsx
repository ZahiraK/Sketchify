import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import PublicProfileContent from "./PublicProfileContent";

// ── Simple Navbar — only shown on standalone /profile/:username ───────────────
const SimpleNavbar = () => {
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth?.user);
  const brand    = authUser?.brand_color || "#6366F1";

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to={authUser ? "/user" : "/"}
          className="text-[18px] font-bold text-[#0F172A] tracking-tight font-poppins hover:opacity-70 transition-opacity"
        >
          Sketchfiy
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {authUser ? (
            <>
              <button
                onClick={() => navigate("/artist/dashboard")}
                className="text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors hidden sm:block"
              >
                My Studio
              </button>
              <div
                onClick={() => navigate(`/profile/${authUser.username}`)}
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-gray-200 cursor-pointer hover:border-gray-300 transition-colors flex-shrink-0"
              >
                {authUser.avatar_url ? (
                  <img
                    src={authUser.avatar_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-white text-[13px] font-bold"
                    style={{ backgroundColor: brand }}
                  >
                    {authUser.display_name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              onClick={() => navigate("/auth")}
              className="px-4 py-2 rounded-xl text-[13px] font-bold text-white transition-all hover:opacity-88"
              style={{ backgroundColor: "#6366F1" }}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

// ── Standalone profile page — used when opening /profile/:username directly ───
const PublicProfile = () => (
  <div className="bg-[#F8FAFC] font-poppins" style={{ minHeight: "100vh", height: "100%" }}>
    <SimpleNavbar />
    {/* No backTo — standalone page has no parent shell to go back to */}
    <PublicProfileContent />
  </div>
);

export default PublicProfile;
