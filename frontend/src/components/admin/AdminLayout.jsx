import React, { useEffect } from "react";
import { Outlet, Navigate, Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard, ShoppingBag, Users, BookOpen, FileText, Settings,
  CreditCard, Cpu, MessageSquare, ShieldCheck, DollarSign, UserCircle, X,
} from "lucide-react";
import AdminHeader from "./AdminTopbar";
import AdminFooter from "./AdminFooter";
import { ADMIN_BRAND, adminBrandLight, adminBrandShadow } from "./adminTheme";
import { getImageUrl } from "../../utils/imageUrl";
import { useAdminT } from "../../utils/adminI18n";
import SketchifyWordmark from "../SketchifyWordmark";

const NAV = [
  { labelKey: "nav.dashboard", icon: LayoutDashboard, to: "/admin" },
  { labelKey: "nav.users", icon: Users, to: "/admin/users" },
  { labelKey: "nav.verifyArtists", icon: ShieldCheck, to: "/admin/verify-artists" },
  { labelKey: "nav.sketchbooks", icon: BookOpen, to: "/admin/sketchbooks" },
  { labelKey: "nav.comments", icon: MessageSquare, to: "/admin/comments" },
  { labelKey: "nav.aiQueue", icon: Cpu, to: "/admin/ai-queue" },
  { labelKey: "nav.listings", icon: ShoppingBag, to: "/admin/marketplace" },
  { labelKey: "nav.sales", icon: FileText, to: "/admin/sales" },
  { labelKey: "nav.fees", icon: DollarSign, to: "/admin/marketplace-fees" },
  { labelKey: "nav.payouts", icon: CreditCard, to: "/admin/payouts" },
  { labelKey: "nav.settings", icon: Settings, to: "/admin/settings" },
  { labelKey: "nav.profile", icon: UserCircle, to: "/admin/profile" },
];

const AdminMobileDrawer = ({ open, onClose, brand, user }) => {
  const { ta } = useAdminT();
  const location = useLocation();

  useEffect(() => { onClose(); }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (path) =>
    path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(path);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 z-30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 start-0 h-full w-[280px] bg-white z-40 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <SketchifyWordmark
              as="h2"
              className="text-[17px] font-bold text-[#0F172A]"
              accentClassName="text-[#6f63ff]"
            />
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: brand }} />
              <p className="text-[11px] text-[#8895A6] font-medium">{ta("brand.dashboard")}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={16} className="text-[#8895A6]" />
          </button>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
            {user?.avatar_url ? (
              <img src={getImageUrl(user.avatar_url)} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-white text-[13px] font-bold"
                style={{ backgroundColor: brand }}
              >
                {user?.display_name?.[0]?.toUpperCase() || "A"}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[#0F172A] text-[14px] truncate">
              {user?.display_name || user?.username || ta("common.adminFallback")}
            </p>
            <p className="text-[#8895A6] text-[11px] truncate">{user?.email}</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-4 flex-1 overflow-y-auto">
          {NAV.map(({ labelKey, icon: Icon, to }) => {
            const active = isActive(to);
            return (
              <Link
                key={labelKey}
                to={to}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all"
                style={
                  active
                    ? { backgroundColor: brand, color: "#fff", boxShadow: adminBrandShadow(brand) }
                    : { color: "#8895A6" }
                }
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = adminBrandLight(brand);
                    e.currentTarget.style.color = brand;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = "";
                    e.currentTarget.style.color = "#8895A6";
                  }
                }}
              >
                <Icon size={18} />
                {ta(labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="px-6 py-4 border-t border-gray-100">
          <Link
            to="/user"
            className="flex items-center gap-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            {ta("nav.backToHome")}
          </Link>
        </div>
      </div>
    </>
  );
};

const AdminSidebar = ({ brand = ADMIN_BRAND }) => {
  const { ta } = useAdminT();
  const location = useLocation();
  const brandLight = adminBrandLight(brand);
  const brandShadow = adminBrandShadow(brand);

  const isActive = (path) =>
    path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(path);

  return (
    <aside className="hidden md:flex w-[210px] bg-white border-e border-gray-100 flex-col py-6 px-3 shrink-0 sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
      <nav className="flex flex-col gap-1 flex-1">
        {NAV.map(({ labelKey, icon: Icon, to }) => {
          const active = isActive(to);
          return (
            <Link
              key={labelKey}
              to={to}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all"
              style={
                active
                  ? { backgroundColor: brand, color: "#fff", boxShadow: brandShadow }
                  : { color: "#8895A6" }
              }
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = brandLight;
                  e.currentTarget.style.color = brand;
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = "";
                  e.currentTarget.style.color = "#8895A6";
                }
              }}
            >
              <Icon size={16} />
              {ta(labelKey)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

const AdminLayout = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const brand = user?.brand_color || ADMIN_BRAND;

  if (!token) {
    return <Navigate to="/auth" replace />;
  }

  if (user && !user.is_admin) {
    return <Navigate to="/user" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] font-poppins flex flex-col">
      <AdminMobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        brand={brand}
        user={user}
      />

      <AdminHeader brand={brand} onMenuOpen={() => setDrawerOpen(true)} />

      <div className="flex flex-1 min-h-0">
        <AdminSidebar brand={brand} />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto min-w-0">
          <Outlet />
        </main>
      </div>

      <AdminFooter brand={brand} />
    </div>
  );
};

export default AdminLayout;
