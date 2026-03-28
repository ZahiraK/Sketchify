import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/authSlice";
import { getImageUrl } from "../utils/imageUrl";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

import "../styles/theme.css";

/* --- ICONS --- */
const SearchIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
);

const BellIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
);

export default function Header() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/auth");
  };

  // Handle hash navigation on page load
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && window.location.pathname === "/") {
      // Small delay to ensure the page is rendered
      setTimeout(() => {
        scrollToSection(hash);
      }, 100);
    }
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleNavClick = (item) => {
    if (item.id === "Home") {
      if (user) {
        navigate("/user");
      } else {
        window.location.href = "/";
      }
    } else if (item.id === "Explore") {
      // Navigate to user landing and scroll to discover section
      if (user) {
        navigate("/user");
        setTimeout(() => scrollToSection("discover"), 100);
      } else {
        window.location.href = "/#discover";
      }
    } else if (item.id === "Live") {
      // Navigate to user landing and scroll to livesession section
      if (user) {
        navigate("/user");
        setTimeout(() => scrollToSection("livesession"), 100);
      } else {
        window.location.href = "/#livesession";
      }
    } else if (item.id === "Artists") {
      // Navigate to user landing and scroll to recommended section
      if (user) {
        navigate("/user");
        setTimeout(() => scrollToSection("recommended"), 100);
      } else {
        window.location.href = "/#recommended";
      }
    } else if (item.to && !item.to.startsWith("#")) {
      navigate(item.to);
    } else {
      window.location.href = item.to;
    }
    setOpen(false); // Close mobile menu after click
  };

  const links = [
    { id: "Home", name: t("nav.home"), to: "/user" },
    { id: "Explore", name: "Explore", to: "/explore" },
    { id: "Live", name: t("nav.lives"), to: "/live" },
    { id: "Artists", name: t("nav.artists"), to: "/artists" },
    { id: "MarketPlace", name: "MarketPlace", to: "/marketplace" },
    { id: "My Library", name: t("nav.library"), to: "/library", authOnly: true },
  ];

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo */}
        <div className="logo">
          <button
            onClick={() => (user ? navigate("/user") : window.location.href = "/")}
            style={{
              textDecoration: "none",
              color: "inherit",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "inherit",
              fontWeight: "bold",
            }}
          >
            Sketchify
          </button>
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:flex gap-8">
          {links.filter(item => !item.authOnly || user).map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className={`text-[13px] font-medium transition-colors hover:text-[#6f63ff] ${
                window.location.pathname === item.to ? 'text-[#6f63ff]' : 'text-gray-600'
              }`}
            >
              {item.name}
            </button>
          ))}
        </nav>

        {/* Desktop buttons */}
        <div className="hidden lg:flex items-center gap-4">
          {user ? (
            <>
              <button className="p-2 text-gray-400 hover:text-[#6f63ff] transition-colors"><SearchIcon /></button>
              <button className="relative p-2 text-gray-400 hover:text-[#6f63ff] transition-colors">
                <BellIcon />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-red-500" />
              </button>
              
              <div className="h-9 w-9 overflow-hidden rounded-full border border-gray-200 cursor-pointer relative" onClick={() => navigate("/user")}>
                {user.avatar_url ? (
                  <>
                    <img 
                      src={getImageUrl(user.avatar_url)} 
                      alt={user.username} 
                      className="h-full w-full object-cover" 
                      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                    />
                    <div className="h-full w-full bg-[#6f63ff] hidden items-center justify-center text-white text-xs font-bold absolute inset-0">
                      {user.username?.charAt(0).toUpperCase()}
                    </div>
                  </>
                ) : (
                  <div className="h-full w-full bg-[#6f63ff] flex items-center justify-center text-white text-xs font-bold">
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {user.is_artist && (
                <button
                  className="btn-outline !py-1.5 !px-4 !text-xs"
                  onClick={() => navigate("/artist")}
                >
                  Dashboard
                </button>
              )}
              <button
                className="btn-primary !py-1.5 !px-4 !text-xs"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="btn-outline"
                onClick={() => (window.location.href = "/auth")}
              >
                Login
              </button>
              <button
                className="btn-primary"
                onClick={() => navigate("/auth", { state: { view: "register" } })}
              >
                Sign Up
              </button>
            </>
          )}
          <LanguageSwitcher />
        </div>

        {/* Mobile menu button */}
        <button className="lg:hidden p-2 text-gray-600" onClick={() => setOpen(!open)}>
          {open ? (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16m-7 6h7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-100 shadow-xl overflow-y-auto max-h-[calc(100vh-80px)] animate-fade-in-up">
          <div className="p-4 space-y-1">
            {links.filter(item => !item.authOnly || user).map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`w-full text-left p-3 rounded-xl text-[14px] font-medium transition-colors
                  ${window.location.pathname === item.to ? 'bg-indigo-50 text-[#6f63ff]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="border-t border-gray-50 p-4">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-2">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-gray-200 relative">
                    {user.avatar_url ? (
                      <>
                        <img 
                          src={getImageUrl(user.avatar_url)} 
                          alt={user.username} 
                          className="h-full w-full object-cover" 
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                        />
                        <div className="h-full w-full bg-[#6f63ff] hidden items-center justify-center text-white text-sm font-bold absolute inset-0">
                          {user.username?.charAt(0).toUpperCase()}
                        </div>
                      </>
                    ) : (
                      <div className="h-full w-full bg-[#6f63ff] flex items-center justify-center text-white text-sm font-bold">
                        {user.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{user.display_name || user.username}</p>
                    <p className="text-xs text-gray-500">@{user.username}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors">
                    <SearchIcon />
                    <span className="text-sm font-medium">Search</span>
                  </button>
                  <button className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors">
                    <BellIcon />
                    <span className="text-sm font-medium">Alerts</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {user.is_artist && (
                    <button
                      className="w-full btn-outline text-center"
                      onClick={() => { navigate("/artist"); setOpen(false); }}
                    >
                      Dashboard
                    </button>
                  )}
                  <button
                    className="w-full btn-primary text-center"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  className="w-full btn-outline text-center"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Login
                </button>
                <button
                  className="w-full btn-primary text-center"
                  onClick={() => navigate("/auth", { state: { view: "register" } })}
                >
                  Sign Up
                </button>
              </div>
            )}
            <div className="mt-4 flex justify-center">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
