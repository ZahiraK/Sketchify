import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/authSlice";
import { getImageUrl } from "../utils/imageUrl";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./UserLanding/LanguageSwitcher";
import NotificationBell from "./UserLanding/NotificationBell";
import ChatIcon from "./UserLanding/ChatIcon";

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

const MenuIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
    </svg>
);

const CloseIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
    </svg>
);

export default function Header() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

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
    setSidebarOpen(false);
    setMobileMenuOpen(false);
  };

  const links = [
    { id: "Home", name: t("nav.home"), to: "/user" },
    { id: "Explore", name: t("nav.explore"), to: "/explore" },
    { id: "Live", name: t("nav.lives"), to: "/live" },
    { id: "Artists", name: t("nav.artists"), to: "/artists" },
    { id: "MarketPlace", name: t("nav.marketplace"), to: "/marketplace" },
    { id: "My Library", name: t("nav.library"), to: "/library", authOnly: true },
  ];

  return (
    <header className="header">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <div 
        className={`lg:hidden fixed top-0 left-0 h-full w-[280px] max-w-[75vw] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <span className="font-bold text-lg text-[#6f63ff]">Sketchify</span>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="p-4 space-y-1">
          {links.filter(item => !item.authOnly || user).map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className={`w-full flex items-center gap-3 text-left p-3 rounded-xl text-[14px] font-medium transition-colors
                ${window.location.pathname === item.to ? 'bg-indigo-50 text-[#6f63ff]' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          {user ? (
            <div className="flex justify-center">
              <LanguageSwitcher />
            </div>
          ) : (
            <div className="space-y-3">
              <button
                className="w-full btn-outline"
                onClick={() => navigate("/auth")}
              >
                {t("header.login")}
              </button>
              <button
                className="w-full btn-primary"
                onClick={() => navigate("/auth", { state: { view: "register" } })}
              >
                {t("header.signup")}
              </button>
              <div className="flex justify-center">
                <LanguageSwitcher />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="header-container">
        {/* Mobile Hamburger Button */}
        <button 
          className="lg:hidden p-2 text-gray-600 mr-2" 
          onClick={() => setSidebarOpen(true)}
        >
          <MenuIcon />
        </button>

        {/* Logo */}
        <div className="logo flex-1 lg:flex-none">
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
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              {/* Search with Input */}
              <form onSubmit={handleSearch} className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
                <button type="submit" className="p-1 text-gray-400 hover:text-[#6f63ff] transition-colors">
                  <SearchIcon />
                </button>
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("header.search")}
                  className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-32 focus:w-48 transition-all"
                />
              </form>

              {/* Chat & Notification */}
              <ChatIcon />
              <NotificationBell />

              {/* Logout Icon */}
              <button 
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-[#6f63ff] transition-colors"
                title={t("header.logout")}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
                </svg>
              </button>

              <LanguageSwitcher />
              
              {/* Avatar - Last Item */}
              <div className="h-9 w-9 overflow-hidden rounded-full border border-gray-200 cursor-pointer relative" onClick={() => navigate("/profile/" + user.username)}>
                {user.avatar_url ? (
                  <>
                    <img 
                      src={getImageUrl(user.avatar_url)} 
                      alt={user.username} 
                      className="h-full w-full object-cover" 
                      onError={(e) => { 
                        e.target.style.display = 'none'; 
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex'; 
                      }}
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
            </>
          ) : (
            <>
              <button
                className="btn-outline"
                onClick={() => (window.location.href = "/auth")}
              >
                {t("header.login")}
              </button>
              <button
                className="btn-primary"
                onClick={() => navigate("/auth", { state: { view: "register" } })}
              >
                {t("header.signup")}
              </button>
              <LanguageSwitcher />
            </>
          )}
        </div>

        {/* Mobile Auth Buttons */}
        <div className="lg:hidden flex items-center gap-1">
          {user && (
            <>
              {/* Chat & Notification - Mobile */}
              <ChatIcon />
              <NotificationBell />
              <button 
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-[#6f63ff] transition-colors"
                title={t("header.logout")}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
                </svg>
              </button>
              
              {/* Avatar - Last Item Mobile */}
              <button 
                onClick={() => navigate("/profile/" + user.username)}
                className="h-8 w-8 overflow-hidden rounded-full border border-gray-200 relative"
              >
                {user.avatar_url ? (
                  <>
                    <img 
                      src={getImageUrl(user.avatar_url)} 
                      alt={user.username} 
                      className="h-full w-full object-cover" 
                      onError={(e) => { 
                        e.target.style.display = 'none'; 
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex'; 
                      }}
                    />
                    <div className="h-full w-full bg-[#6f63ff] hidden items-center justify-center text-white text-[10px] font-bold absolute inset-0">
                      {user.username?.charAt(0).toUpperCase()}
                    </div>
                  </>
                ) : (
                  <div className="h-full w-full bg-[#6f63ff] flex items-center justify-center text-white text-[10px] font-bold">
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
