import React from "react";
import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { useSelector } from "react-redux";
import MySketchbooks from "./MySketchbooks";
import ArtistDashboard from "./ArtistDashboard";
import CreateSketchbook from "./CreateSketchbook";
import SketchbookOverview from "./SketchbookOverview.jsx";

/**
 * Brand color system
 * ─────────────────
 * The artist's brand_color (stored in DB, e.g. "#6366F1") is injected
 * as a CSS variable --brand at the shell root div.
 *
 * Every child component uses `var(--brand)` via inline styles for:
 *   - Active nav underline & text
 *   - Buttons (bg, shadow)
 *   - Sidebar active item
 *   - Stat card icons
 *   - Storage bar
 *   - Bell dot
 *   - Sketchbook card hover border
 *
 * This means each artist sees their own color throughout their studio
 * with zero extra code — just change brand_color in the DB.
 *
 * Helper: generates a transparent version of the brand color for
 * backgrounds/shadows (e.g. active nav bg, card shadows).
 */

// Converts hex to rgba string: hexToRgba("#6366F1", 0.1) → "rgba(99,102,241,0.1)"
const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};

// ── Shared Header ─────────────────────────────────────────────────────────────
const StudioHeader = ({ showSidebar = false, brand = "#6366F1" }) => {
  const location = useLocation();
  const isSketchbooks = location.pathname.includes("sketchbooks");
  const isDashboard = location.pathname.includes("dashboard");
  const user = useSelector((state) => state.auth?.user);

  return (
    <header className="bg-white border-b border-gray-100 py-4 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center">
        {/* Logo block — always exactly w-[210px] to match sidebar width */}
        <div className="w-[210px] px-6 flex-shrink-0">
          <h1 className="text-[18px] font-bold text-[#0F172A] tracking-tight font-poppins">
            Sketchfiy
          </h1>
          {/* Brand color dot next to "Artist Studio" */}
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: brand }}
            />
            <p className="text-[11px] text-[#8895A6] font-medium">
              Artist Studio
            </p>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex items-center gap-8">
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
              isDashboard ? "border-b-2" : "text-[#8895A6] hover:text-[#0F172A]"
            }`}
          >
            Dashboard
          </Link>
        </nav>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 pr-6">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 w-52">
          <Search size={14} className="text-[#9DAABB]" />
          <input
            placeholder="Search"
            className="bg-transparent text-[13px] outline-none text-[#0F172A] placeholder:text-[#9DAABB] w-full font-poppins"
          />
        </div>

        {showSidebar && (
          <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors relative">
            <Bell size={16} className="text-[#8895A6]" />
            {/* Bell dot uses brand color */}
            <span
              className="absolute top-1 right-1 w-2 h-2 rounded-full"
              style={{ backgroundColor: brand }}
            />
          </button>
        )}

        <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm">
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
    </header>
  );
};

// ── Shared Footer ─────────────────────────────────────────────────────────────
const StudioFooter = ({ brand = "#6366F1" }) => (
  <footer className="bg-white border-t border-gray-100 px-10 py-5 flex items-center justify-between font-poppins">
    <p className="text-[11px] text-[#8895A6] font-medium">
      2026 Sketchify. All rights reserved.
    </p>
    <div className="flex gap-6 text-[11px] text-[#8895A6] font-medium">
      {["Terms Service", "Privacy policy", "Support"].map((label) => (
        <button
          key={label}
          className="transition-colors hover:opacity-80"
          style={{ color: "inherit" }}
          onMouseEnter={(e) => (e.target.style.color = brand)}
          onMouseLeave={(e) => (e.target.style.color = "")}
        >
          {label}
        </button>
      ))}
    </div>
  </footer>
);

// ── Shell ─────────────────────────────────────────────────────────────────────
const ArtistStudio = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("dashboard");
  const user = useSelector((state) => state.auth?.user);

  // Use artist's brand color, fallback to Sketchify default
  const brand = user?.brand_color || "#6366F1";

  // Inject CSS variable + rgba variants at the root so ALL
  // child components can use var(--brand) and var(--brand-light)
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
      <StudioHeader showSidebar={isDashboard} brand={brand} />

      <div className="flex-1 flex flex-col">
        <Routes>
          <Route index element={<Navigate to="sketchbooks" replace />} />
          <Route path="sketchbooks" element={<MySketchbooks brand={brand} />} />
          <Route path="sketchbooks/create" element={<CreateSketchbook />} />
          <Route path="sketchbooks/:id" element={<SketchbookOverview />} />
          <Route path="dashboard" element={<ArtistDashboard brand={brand} />} />
          <Route path="*" element={<Navigate to="sketchbooks" replace />} />
        </Routes>
      </div>

      <StudioFooter brand={brand} />
    </div>
  );
};

export default ArtistStudio;
export { StudioHeader, StudioFooter, hexToRgba };
