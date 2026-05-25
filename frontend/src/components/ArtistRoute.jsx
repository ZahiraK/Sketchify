import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";

/**
 * Requires auth (parent ProtectedRoute) + is_artist.
 * Non-artists are sent to onboarding.
 */
const ArtistRoute = () => {
  const { user, loading, token } = useSelector((state) => state.auth);
  const hasToken = token || localStorage.getItem("token");

  if (!hasToken) {
    return <Navigate to="/auth" replace />;
  }

  if (loading || (hasToken && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <Loader2 size={28} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user?.is_artist) {
    return <Navigate to="/become-artist" replace />;
  }

  return <Outlet />;
};

export default ArtistRoute;
