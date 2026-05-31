import { useState, useEffect, useMemo } from "react";

import { useNavigate, useLocation } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";

import { logout } from "../features/authSlice";

import { getImageUrl } from "../utils/imageUrl";

import { useTranslation } from "react-i18next";

import {
  Home,
  Compass,
  Radio,
  Users,
  ShoppingBag,
  BookOpen,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import LanguageSwitcher from "./UserLanding/LanguageSwitcher";

import NotificationBell from "./UserLanding/NotificationBell";

import ChatIcon from "./UserLanding/ChatIcon";

import SketchifyWordmark from "./SketchifyWordmark";

function isNavActive(pathname, item) {
  const targets = item.match ?? [item.to];

  return targets.some((target) => {
    if (target === "/") {
      return pathname === "/";
    }

    return pathname === target || pathname.startsWith(`${target}/`);
  });
}

function isMarketplaceNavActive(pathname) {
  if (pathname === "/marketplace") return true;
  if (!pathname.startsWith("/marketplace/")) return false;
  return !pathname.startsWith("/marketplace/purchase");
}

export default function Header() {
  const { t } = useTranslation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();

  const location = useLocation();

  const dispatch = useDispatch();

  const { user, token, loading: authLoading } = useSelector((state) => state.auth);
  const isAuthenticated = Boolean(token && (user || authLoading));

  const links = useMemo(() => {
    const homePath = isAuthenticated ? "/user" : "/";

    return [
      {
        id: "Home",

        name: t("nav.home"),

        to: homePath,

        match: isAuthenticated ? ["/user"] : ["/"],

        icon: Home,
      },

      {
        id: "Explore",

        name: t("nav.explore"),

        to: "/explore",

        match: ["/explore", "/techniques"],

        icon: Compass,
      },

      {
        id: "Live",

        name: t("nav.lives"),

        to: "/live-sessions",

        match: ["/live-sessions", "/live"],

        icon: Radio,
      },

      {
        id: "Artists",

        name: t("nav.artists"),

        to: "/artists",

        match: ["/artists", "/recommended-artists"],

        icon: Users,
      },

      {
        id: "MarketPlace",

        name: t("nav.marketplace"),

        to: "/marketplace",

        match: ["/marketplace"],

        icon: ShoppingBag,
      },

      {
        id: "My Library",

        name: t("nav.library"),

        to: "/library",

        match: ["/library", "/history"],

        authOnly: true,

        icon: BookOpen,
      },
    ];
  }, [t, isAuthenticated]);

  const visibleLinks = links.filter((item) => !item.authOnly || isAuthenticated);

  const handleLogout = () => {
    dispatch(logout());

    navigate("/auth");
  };

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");

    if (hash && window.location.pathname === "/") {
      setTimeout(() => {
        const element = document.getElementById(hash);

        element?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleNavClick = (item) => {
    navigate(item.to);

    setSidebarOpen(false);
  };

  const renderNavItem = (item, variant = "desktop") => {
    const active =
      item.id === "MarketPlace"
        ? isMarketplaceNavActive(location.pathname)
        : isNavActive(location.pathname, item);

    const Icon = item.icon;

    if (variant === "mobile") {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleNavClick(item)}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] font-medium transition-colors ${
            active
              ? "bg-indigo-50 text-[#6f63ff]"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Icon size={18} strokeWidth={active ? 2.25 : 2} />

          <span>{item.name}</span>
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item)}
        className={`relative pb-2 text-[13px] font-medium transition-colors hover:text-[#6f63ff] ${
          active ? "text-[#6f63ff]" : "text-gray-600"
        }`}
      >
        {item.name}

        {active && (
          <span className="absolute -bottom-1 left-0 right-0 mx-auto h-0.5 w-4 rounded-full bg-[#6f63ff]" />
        )}
      </button>
    );
  };

  return (
    <header className="header">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[280px] max-w-[80vw] flex-col bg-white shadow-xl transition-transform duration-300 ease-in-out lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-4">
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? "/user" : "/")}
            className="text-lg font-bold text-[#0F172A]"
          >
            <SketchifyWordmark accentClassName="text-[#6f63ff]" />
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {visibleLinks.map((item) => renderNavItem(item, "mobile"))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          {isAuthenticated ? (
            <div className="space-y-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}`)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-[#6f63ff] text-xs font-bold text-white">
                    {user.avatar_url ? (
                      <img
                        src={getImageUrl(user.avatar_url)}
                        alt={user.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user.username?.charAt(0).toUpperCase()
                    )}
                  </span>

                  <span className="truncate">{user.username}</span>
                </button>
              ) : (
                <div className="h-10 animate-pulse rounded-xl bg-gray-100" />
              )}

              <div className="flex justify-center">
                <LanguageSwitcher />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                className="btn-outline w-full"
                onClick={() => navigate("/auth")}
              >
                {t("header.login")}
              </button>

              <button
                type="button"
                className="btn-primary w-full"
                onClick={() =>
                  navigate("/auth", { state: { view: "register" } })
                }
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

      <div className="header-container lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="logo min-w-0 flex-1 lg:flex-none">
            <button
              type="button"
              onClick={() => (isAuthenticated ? navigate("/user") : navigate("/"))}
              className="truncate border-none bg-transparent text-lg font-bold text-inherit cursor-pointer"
            >
              <SketchifyWordmark accentClassName="text-[#6f63ff]" />
            </button>
          </div>
        </div>

        <nav className="hidden items-center justify-center gap-7 lg:flex">
          {visibleLinks.map((item) => renderNavItem(item))}
        </nav>

        <div className="flex min-w-0 items-center justify-end gap-1 lg:gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            {isAuthenticated ? (
              <>
                <ChatIcon />

                <NotificationBell variant="desktop" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full p-2 text-gray-400 transition-colors hover:text-[#6f63ff]"
                  title={t("header.logout")}
                >
                  <LogOut size={20} />
                </button>

                <LanguageSwitcher />

                {user ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/profile/${user.username}`)}
                    className="relative h-9 w-9 overflow-hidden rounded-full border border-gray-200"
                    aria-label="Profile"
                  >
                    {user.avatar_url ? (
                      <img
                        src={getImageUrl(user.avatar_url)}
                        alt={user.username}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-[#6f63ff] text-xs font-bold text-white">
                        {user.username?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </button>
                ) : (
                  <span className="inline-block h-9 w-9 animate-pulse rounded-full bg-gray-200" />
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => navigate("/auth")}
                >
                  {t("header.login")}
                </button>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    navigate("/auth", { state: { view: "register" } })
                  }
                >
                  {t("header.signup")}
                </button>

                <LanguageSwitcher />
              </>
            )}
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-0.5 lg:hidden">
              <ChatIcon />

              <NotificationBell variant="mobile" />

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full p-2 text-gray-600 transition-colors hover:text-[#6f63ff]"
                title={t("header.logout")}
              >
                <LogOut size={20} />
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}`)}
                  className="relative h-8 w-8 overflow-hidden rounded-full border border-gray-200"
                  aria-label="Profile"
                >
                  {user.avatar_url ? (
                    <img
                      src={getImageUrl(user.avatar_url)}
                      alt={user.username}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#6f63ff] text-[10px] font-bold text-white">
                      {user.username?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>
              ) : (
                <span className="inline-block h-8 w-8 animate-pulse rounded-full bg-gray-200" />
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
