import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axios";

const MaintenanceBanner = () => {
  const user = useSelector((state) => state.auth.user);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let cancelled = false;
    axiosInstance.get("/platform/status")
      .then((res) => { if (!cancelled) setStatus(res.data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  if (!status?.maintenance_mode || user?.is_admin) return null;

  const siteName = status.site_name || "Sketchify";

  return (
    <div
      className="sticky top-0 z-[9999] w-full bg-amber-500 text-white text-center text-sm font-semibold py-2.5 px-4 shadow-md"
      role="status"
    >
      {siteName} is under maintenance — some features may be unavailable. Please try again later.
    </div>
  );
};

export default MaintenanceBanner;
