import React, { useState, useEffect, useRef } from "react";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  Outlet,
  useOutletContext,
} from "react-router-dom";
import {
  Search,
  Menu,
  X,
  BookOpen,
  LayoutDashboard,
  ShoppingBag,
  Cpu,
  Settings,
  LifeBuoy,
} from "lucide-react";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import MySketchbooks from "./MySketchbooks";
import ArtistDashboard from "./ArtistDashboard";
import CreateSketchbook from "./CreateSketchbook";
import SketchbookOverview from "./SketchbookOverview";
import ArchivedSketchbooks from "./ArchivedSketchbooks";
import SalesPage from "./SalesPage";
import SettingsPage from "./SettingsPage";
import SupportPage from "./SupportPage";
import NotificationPanel, {
  NotificationBell,
} from "../../components/ArtistStudio/NotificationPanel";
import SearchBar from "../../components/ArtistStudio/SearchBar";

// ── Utility ───────────────────────────────────────────────────────────────────
const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};

// ── Studio Context — shares shell state (notifOpen etc) with nested pages ────────
import { createContext, useContext } from "react";
const StudioContext = createContext({});
export const useStudio = () => useContext(StudioContext);

// ── Mobile Drawer ─────────────────────────────────────────────────────────────
// Slides in from the left on mobile when hamburger is tapped
const MobileDrawer = ({ open, onClose, brand, user }) => {
  const location = useLocation();

  const NAV = [
    {
      label: "My Sketchbooks",
      to: "/artist/sketchbooks",
      icon: <BookOpen size={18} />,
    },
    {
      label: "Dashboard",
      to: "/artist/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    { label: "Marketplace", to: "#", icon: <ShoppingBag size={18} /> },
    { label: "AI Tools", to: "#", icon: <Cpu size={18} /> },
    { label: "Settings", to: "/artist/settings", icon: <Settings size={18} /> },
    { label: "Support", to: "/artist/support", icon: <LifeBuoy size={18} /> },
  ];

  // Close drawer on route change
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 z-30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 left-0 h-full w-[280px] bg-white z-40 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-[17px] font-bold text-[#0F172A]">Sketchfiy</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: brand }}
              />
              <p className="text-[11px] text-[#8895A6] font-medium">
                Artist Studio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={16} className="text-[#8895A6]" />
          </button>
        </div>

        {/* Artist info */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt="avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src="https://i.pravatar.cc/40?img=5"
                alt="avatar"
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[#0F172A] text-[14px] truncate">
              {user?.display_name || user?.username || "Artist"}
            </p>
            <p className="text-[#8895A6] text-[11px] truncate">{user?.email}</p>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-1 px-3 py-4 flex-1 overflow-y-auto">
          {NAV.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to !== "#" && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all"
                style={
                  isActive
                    ? {
                        backgroundColor: brand,
                        color: "#fff",
                        boxShadow: `0 4px 12px ${brand}30`,
                      }
                    : { color: "#8895A6" }
                }
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = `${brand}10`;
                    e.currentTarget.style.color = brand;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "";
                    e.currentTarget.style.color = "#8895A6";
                  }
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer links */}
        <div className="px-6 py-4 border-t border-gray-100 flex flex-col gap-3">
          <Link
            to="/user"
            className="flex items-center gap-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Home
          </Link>
          <p className="text-[11px] text-[#8895A6]">
            2026 Sketchify. All rights reserved.
          </p>
        </div>
      </div>
    </>
  );
};

// ── Shared Header ─────────────────────────────────────────────────────────────
const StudioHeader = ({
  showSidebar = false,
  brand = "#6366F1",
  onMenuOpen,
  onNotifOpen,
  unreadCount = 0,
}) => {
  const location = useLocation();
  const isSketchbooks = location.pathname === "/artist/sketchbooks";
  const isDashboard = location.pathname.includes("dashboard");
  const user = useSelector((state) => state.auth?.user);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
      <div className="flex items-center justify-between py-3 px-4 md:py-4 md:px-0">
        {/* LEFT — hamburger (mobile) + logo */}
        <div className="flex items-center">
          {/* Hamburger — mobile only */}
          <button
            onClick={onMenuOpen}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors mr-2"
          >
            <Menu size={20} className="text-[#0F172A]" />
          </button>

          {/* Logo — clicking returns to user landing page */}
          <Link to="/user" className="md:w-[210px] md:px-6 flex-shrink-0 group">
            <h1 className="text-[17px] md:text-[18px] font-bold text-[#0F172A] tracking-tight font-poppins group-hover:opacity-70 transition-opacity">
              Sketchfiy
            </h1>
            <div className="hidden md:flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: brand }}
              />
              <p className="text-[11px] text-[#8895A6] font-medium">
                Artist Studio
              </p>
            </div>
          </Link>

          {/* Desktop nav — hidden on mobile */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/artist/sketchbooks"
              style={
                isSketchbooks ? { color: brand, borderBottomColor: brand } : {}
              }
              className={`text-[14px] font-semibold transition-colors pb-0.5 ${
                isSketchbooks
                  ? "border-b-2"
                  : "text-[#8895A6] hover:text-[#0F172A]"
              }`}
            >
              My Sketchbooks
            </Link>
            <Link
              to="/artist/dashboard"
              style={
                isDashboard ? { color: brand, borderBottomColor: brand } : {}
              }
              className={`text-[14px] font-semibold transition-colors pb-0.5 ${
                isDashboard
                  ? "border-b-2"
                  : "text-[#8895A6] hover:text-[#0F172A]"
              }`}
            >
              Dashboard
            </Link>
          </nav>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-2 md:gap-4 md:pr-6">
          {/* Search — desktop full SearchBar component */}
          <div className="hidden md:block w-52">
            <SearchBar brand={brand} placeholder="Search..." />
          </div>

          {/* Mobile search icon */}
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
            onClick={() => setSearchOpen((p) => !p)}
          >
            <Search size={18} className="text-[#8895A6]" />
          </button>

          {/* Bell with badge */}
          <NotificationBell
            brand={brand}
            unreadCount={unreadCount}
            onClick={onNotifOpen}
          />

          {/* Avatar */}
          <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt="avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src="https://i.pravatar.cc/40?img=5"
                alt="avatar"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile search bar — expands below header when icon tapped */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3">
          <SearchBar brand={brand} placeholder="Search sketchbooks..." />
        </div>
      )}

      {/* Mobile active page indicator — shows current page name below header */}
      <div className="md:hidden flex border-t border-gray-100">
        <Link
          to="/artist/sketchbooks"
          className="flex-1 text-center py-2.5 text-[12px] font-semibold transition-colors border-b-2"
          style={
            isSketchbooks
              ? { color: brand, borderBottomColor: brand }
              : { color: "#8895A6", borderBottomColor: "transparent" }
          }
        >
          My Sketchbooks
        </Link>
        <Link
          to="/artist/dashboard"
          className="flex-1 text-center py-2.5 text-[12px] font-semibold transition-colors border-b-2"
          style={
            isDashboard
              ? { color: brand, borderBottomColor: brand }
              : { color: "#8895A6", borderBottomColor: "transparent" }
          }
        >
          Dashboard
        </Link>
      </div>
    </header>
  );
};

// ── Shared Footer ─────────────────────────────────────────────────────────────
const StudioFooter = ({ brand = "#6366F1" }) => (
  <footer className="bg-white border-t border-gray-100 font-poppins">
    <div className="px-4 md:px-10 py-4 md:py-5 flex flex-col md:flex-row items-center justify-between gap-3">
      <p className="text-[11px] text-[#8895A6] font-medium">
        2026 Sketchify. All rights reserved.
      </p>
      <div className="flex gap-4 md:gap-6 text-[11px] text-[#8895A6] font-medium">
        {["Terms Service", "Privacy policy", "Support"].map((label) => (
          <button
            key={label}
            className="transition-colors"
            onMouseEnter={(e) => (e.target.style.color = brand)}
            onMouseLeave={(e) => (e.target.style.color = "")}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  </footer>
);

// ── Dashboard Sidebar Layout ──────────────────────────────────────────────────
// Wraps dashboard, sales, settings with a persistent sidebar
const DashboardLayout = ({ brand = "#6366F1" }) => {
  const location = useLocation();
  const user = useSelector((state) => state.auth?.user);
  const brandLight = `${brand}12`;
  const brandShadow = `0 4px 14px ${brand}40`;

  const NAV = [
    {
      label: "Dashboard",
      icon: <LayoutDashboard size={16} />,
      to: "/artist/dashboard",
    },
    {
      label: "Sketchbook",
      icon: <BookOpen size={16} />,
      to: "/artist/sketchbooks",
    },
    { label: "Marketplace", icon: <ShoppingBag size={16} />, to: "#" },
    { label: "AI Tools", icon: <Cpu size={16} />, to: "#" },
    { label: "Settings", icon: <Settings size={16} />, to: "/artist/settings" },
    { label: "Support", icon: <LifeBuoy size={16} />, to: "/artist/support" },
  ];

  // Storage from Redux user — storage_used_mb and storage_limit_mb are in MB
  const storageUsedMb = user?.storage_used_mb ?? 0;
  const storageLimitMb = user?.storage_limit_mb ?? 512;
  const storageUsedGb =
    storageUsedMb > 0 ? (storageUsedMb / 1024).toFixed(1) : "0.0";
  const storageLimitGb =
    storageLimitMb > 0 ? (storageLimitMb / 1024).toFixed(1) : "0.5";
  const storagePercent =
    storageLimitMb > 0
      ? Math.min(Math.round((storageUsedMb / storageLimitMb) * 100), 100)
      : 0;

  return (
    <div className="flex flex-1 min-h-0">
      {/* Sidebar — hidden on mobile (hamburger drawer handles it) */}
      <aside className="hidden md:flex w-[210px] bg-white border-r border-gray-100 flex-col py-6 px-3 shrink-0 sticky top-[73px] h-[calc(100vh-73px)]">
        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to !== "#" &&
                location.pathname.startsWith(item.to) &&
                item.to !== "/artist/sketchbooks");
            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all"
                style={
                  isActive
                    ? {
                        backgroundColor: brand,
                        color: "#fff",
                        boxShadow: brandShadow,
                      }
                    : { color: "#8895A6" }
                }
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = brandLight;
                    e.currentTarget.style.color = brand;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "";
                    e.currentTarget.style.color = "#8895A6";
                  }
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Storage bar */}
        <div
          className="rounded-xl p-4 mx-1"
          style={{ backgroundColor: brandLight }}
        >
          <p className="text-[12px] font-bold text-[#0F172A] mb-2">Storage</p>
          <div className="w-full h-2 bg-white rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${storagePercent}%`,
                backgroundColor: storagePercent > 80 ? "#EF4444" : brand,
              }}
            />
          </div>
          <p className="text-[11px] text-[#8895A6] font-medium">
            {storageUsedGb} GB of {storageLimitGb} GB
          </p>
        </div>
      </aside>

      {/* Page content renders here via Outlet */}
      <Outlet />
    </div>
  );
};

// ── Shell ─────────────────────────────────────────────────────────────────────
const ArtistStudio = () => {
  const location = useLocation();
  const user = useSelector((state) => state.auth?.user);
  const brand = user?.brand_color || "#6366F1";
  const isDashboard = location.pathname.includes("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread count on mount so bell badge shows immediately
  useEffect(() => {
    axiosInstance
      .get("/artist/notifications")
      .then((res) => setUnreadCount(res.data.unread_count ?? 0))
      .catch(() => {});
  }, []);

  const cssVars = {
    "--brand": brand,
    "--brand-light": hexToRgba(brand, 0.08),
    "--brand-mid": hexToRgba(brand, 0.15),
    "--brand-shadow": hexToRgba(brand, 0.25),
  };

  return (
    <div
      className="min-h-screen bg-[#F6F7F9] font-poppins flex flex-col"
      style={cssVars}
    >
      {/* Mobile drawer */}
      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        brand={brand}
        user={user}
      />

      {/* Shared header */}
      <StudioHeader
        brand={brand}
        onMenuOpen={() => setDrawerOpen(true)}
        onNotifOpen={() => setNotifOpen(true)}
        unreadCount={unreadCount}
      />

      {/* Page content */}
      <div className="flex-1 flex flex-col">
        <StudioContext.Provider
          value={{ openNotifications: () => setNotifOpen(true) }}
        >
          <Routes>
            <Route index element={<Navigate to="sketchbooks" replace />} />
            <Route
              path="sketchbooks"
              element={<MySketchbooks brand={brand} />}
            />
            <Route path="sketchbooks/create" element={<CreateSketchbook />} />
            <Route
              path="sketchbooks/archived"
              element={<ArchivedSketchbooks brand={brand} />}
            />
            <Route path="sketchbooks/:id" element={<SketchbookOverview />} />
            <Route element={<DashboardLayout brand={brand} />}>
              <Route
                path="dashboard"
                element={<ArtistDashboard brand={brand} />}
              />
              <Route path="sales" element={<SalesPage brand={brand} />} />
              <Route
                path="settings"
                element={
                  <SettingsPage brand={brand} onBrandChange={(c) => {}} />
                }
              />
              <Route path="support" element={<SupportPage brand={brand} />} />
              <Route path="support" element={<SupportPage brand={brand} />} />
            </Route>
            <Route path="*" element={<Navigate to="sketchbooks" replace />} />
          </Routes>
        </StudioContext.Provider>
      </div>

      {/* Notification panel */}
      <NotificationPanel
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        brand={brand}
        onUnreadCountChange={setUnreadCount}
      />

      {/* Shared footer */}
      <StudioFooter brand={brand} />
    </div>
  );
};

export default ArtistStudio;
export { StudioHeader, StudioFooter, hexToRgba };
