import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Search, Bell, X, LogOut, User as UserIcon, Clock, CheckCircle, ShoppingCart, Trash2, Settings, Menu } from "lucide-react";
import axiosInstance from "../../api/axios";
import { logout } from "../../features/authSlice";
import AdminAvatar from "./AdminAvatar";
import { ADMIN_BRAND, adminBrandLight } from "./adminTheme";
import { getImageUrl } from "../../utils/imageUrl";

const GlobalSearch = ({ navigate, brand = ADMIN_BRAND }) => {
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const doSearch = useCallback(async (val) => {
    if (val.length < 2) { setResults(null); setOpen(false); return; }
    setLoading(true);
    try {
      const r = await axiosInstance.get("/admin/search", { params: { q: val } });
      setResults(r.data);
      setOpen(true);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const onChange = (e) => {
    const val = e.target.value;
    setQ(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => doSearch(val), 320);
  };

  const go = (path) => { setOpen(false); setQ(""); setResults(null); navigate(path); };
  const hasResults = results && (results.users?.length > 0 || results.sketchbooks?.length > 0);

  return (
    <div className="relative w-full" ref={ref}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8895A6] pointer-events-none" size={16} />
      <input
        type="text"
        value={q}
        onChange={onChange}
        onFocus={() => { if (results) setOpen(true); }}
        placeholder="Search users, sketchbooks…"
        className="w-full pl-9 pr-8 py-2 bg-[#F6F7F9] border border-gray-100 rounded-xl text-[13px] text-[#0F172A] placeholder:text-[#8895A6] focus:outline-none focus:bg-white focus:border-indigo-200 transition-all"
      />
      {q && (
        <button
          onClick={() => { setQ(""); setResults(null); setOpen(false); }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#CBD5E1] hover:text-[#8895A6]"
        >
          <X size={14} />
        </button>
      )}

      {open && (
        <div className="absolute top-11 left-0 w-full min-w-[280px] bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent" style={{ borderColor: brand }} />
            </div>
          ) : !hasResults ? (
            <p className="text-center text-[12px] text-[#8895A6] py-8">No results for &ldquo;{q}&rdquo;</p>
          ) : (
            <>
              {results.users?.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-[#8895A6] uppercase tracking-wide px-4 pt-4 pb-2">Users</p>
                  {results.users.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => go("/admin/users")}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                    >
                      <AdminAvatar src={u.avatar_url} name={u.username} size={32} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-[#0F172A] truncate">{u.display_name || u.username}</p>
                        <p className="text-[11px] text-[#8895A6]">@{u.username}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {results.sketchbooks?.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-[#8895A6] uppercase tracking-wide px-4 pt-4 pb-2">Sketchbooks</p>
                  {results.sketchbooks.map((sb) => (
                    <button
                      key={sb.id}
                      onClick={() => go(`/admin/sketchbooks/${sb.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ background: sb.cover_color || brand }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-[#0F172A] truncate">{sb.title}</p>
                        <p className="text-[11px] text-[#8895A6]">@{sb.username}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const NOTIF_ICONS = {
  pending_review: <Clock size={14} className="text-amber-500" />,
  new_user: <CheckCircle size={14} className="text-emerald-500" />,
  new_sale: <ShoppingCart size={14} className="text-purple-500" />,
};

const AdminHeader = ({ brand = ADMIN_BRAND, onMenuOpen }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const r = await axiosInstance.get("/admin/notifications/unread-count");
      setUnreadCount(r.data.unread_count ?? 0);
    } catch { /* silent */ }
  }, []);

  const fetchNotifs = useCallback(async () => {
    try {
      const r = await axiosInstance.get("/admin/notifications");
      setNotifs(r.data.notifications ?? []);
      setUnreadCount(r.data.unread_count ?? 0);
    } catch { /* silent */ }
  }, []);

  useEffect(() => { fetchUnreadCount(); }, [fetchUnreadCount]);
  useEffect(() => { if (notifOpen) fetchNotifs(); }, [notifOpen, fetchNotifs]);

  useEffect(() => {
    const h = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const getPath = (n) => {
    switch (n.type) {
      case "pending_review": return `/admin/sketchbooks/${n.link_id}`;
      case "new_user": return "/admin/users";
      case "new_sale": return "/admin/marketplace";
      default: return "/admin";
    }
  };

  const handleNotifClick = async (n) => {
    try {
      if (!n.is_read) {
        await axiosInstance.patch(`/admin/notifications/${n.id}/read`);
        setUnreadCount((prev) => Math.max(0, prev - 1));
        setNotifs((prev) => prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)));
      }
      navigate(getPath(n));
      setNotifOpen(false);
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const handleMarkAllRead = async (e) => {
    e?.stopPropagation();
    try {
      await axiosInstance.patch("/admin/notifications/read-all");
      setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const handleDelete = async (e, n) => {
    e.stopPropagation();
    try {
      await axiosInstance.delete(`/admin/notifications/${n.id}`);
      setNotifs((prev) => prev.filter((x) => x.id !== n.id));
      if (!n.is_read) setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const handleLogout = () => { dispatch(logout()); navigate("/auth"); };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
      <div className="flex items-center justify-between py-3 px-4 md:py-4 md:px-0">
        <div className="flex items-center min-w-0">
          <button
            onClick={onMenuOpen}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors mr-2"
          >
            <Menu size={20} className="text-[#0F172A]" />
          </button>

          <Link to="/admin" className="md:w-[210px] md:px-6 flex-shrink-0 group">
            <h1 className="text-[17px] md:text-[18px] font-bold text-[#0F172A] tracking-tight group-hover:opacity-70 transition-opacity">
              Sketchfiy
            </h1>
            <div className="hidden md:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: brand }} />
              <p className="text-[11px] text-[#8895A6] font-medium">Admin Console</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-4 md:pr-6">
          <div className="hidden md:block w-52">
            <GlobalSearch navigate={navigate} brand={brand} />
          </div>

          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
            onClick={() => setSearchOpen((p) => !p)}
          >
            <Search size={18} className="text-[#8895A6]" />
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors relative"
            >
              <Bell size={16} className="text-[#8895A6]" />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white"
                  style={{ backgroundColor: brand }}
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-11 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <span className="text-[14px] font-bold text-[#0F172A]">Notifications</span>
                  {unreadCount > 0 ? (
                    <button onClick={handleMarkAllRead} className="text-[11px] font-semibold hover:underline" style={{ color: brand }}>
                      Mark all read
                    </button>
                  ) : notifs.length > 0 ? (
                    <span className="text-[10px] font-medium text-[#8895A6]">All caught up</span>
                  ) : null}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                  {notifs.length === 0 ? (
                    <p className="p-8 text-center text-[12px] text-[#8895A6]">No recent activity</p>
                  ) : notifs.map((n, i) => (
                    <div
                      key={i}
                      onClick={() => handleNotifClick(n)}
                      className={`group flex items-start gap-3 p-3.5 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? "" : ""}`}
                      style={!n.is_read ? { backgroundColor: adminBrandLight(brand) } : {}}
                    >
                      <div className="mt-0.5 flex-shrink-0 relative">
                        {n.avatar ? (
                          <AdminAvatar src={n.avatar} name={n.message} size={24} />
                        ) : (
                          <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center">
                            {NOTIF_ICONS[n.type] || <Bell size={12} className="text-[#8895A6]" />}
                          </div>
                        )}
                        {!n.is_read && (
                          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: brand }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-[12px] leading-tight ${!n.is_read ? "font-bold text-[#0F172A]" : "font-medium text-[#8895A6]"}`}>
                          {n.message}
                        </p>
                        <p className="text-[10px] text-[#CBD5E1] mt-0.5">{n.sub || n.time}</p>
                      </div>
                      <button
                        title="Dismiss"
                        onClick={(e) => handleDelete(e, n)}
                        className="p-1 rounded-md text-[#CBD5E1] hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
                <Link
                  to="/admin/ai-queue?status=failed"
                  className="block p-3 text-center text-[11px] font-bold hover:bg-gray-50 border-t border-gray-100 transition-colors"
                  style={{ color: brand }}
                  onClick={() => setNotifOpen(false)}
                >
                  View AI Queue
                </Link>
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0 hover:opacity-80 transition-opacity"
            >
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
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-11 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden py-2 px-2 z-50">
                <div className="px-3 py-2 mb-1">
                  <p className="text-[13px] font-bold text-[#0F172A] truncate">{user?.display_name || user?.username}</p>
                  <p className="text-[11px] text-[#8895A6]">Administrator</p>
                </div>
                <div className="h-px bg-gray-100 mx-2 mb-1" />
                <button
                  onClick={() => { navigate("/admin/profile"); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#8895A6] hover:bg-gray-50 hover:text-[#0F172A] transition-all"
                >
                  <UserIcon size={16} /> My Profile
                </button>
                <button
                  onClick={() => { navigate("/admin/settings"); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#8895A6] hover:bg-gray-50 hover:text-[#0F172A] transition-all"
                >
                  <Settings size={16} /> Settings
                </button>
                <div className="h-px bg-gray-100 my-1 mx-2" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-red-500 hover:bg-red-50 transition-all"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="md:hidden px-4 pb-3">
          <GlobalSearch navigate={navigate} brand={brand} />
        </div>
      )}
    </header>
  );
};

export default AdminHeader;
