import React, { useState, useEffect } from "react";
import {
  X, Bell, CheckCheck, Trash2,
  ShoppingCart, UserPlus, Heart,
  Radio, BookOpen, AlertCircle, Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

// ── Type config ───────────────────────────────────────────────────────────────
const TYPE_CONFIG = {
  sale_success:      { icon: ShoppingCart, bg: "bg-green-50",  color: "#16A34A" },
  new_follower:      { icon: UserPlus,     bg: "bg-orange-50", color: "#EA580C" },
  new_message:       { icon: Bell,         bg: "bg-blue-50",   color: "#2563EB" },
  sketchbook_like:   { icon: Heart,        bg: "bg-pink-50",   color: "#DB2777" },
  live_start:        { icon: Radio,        bg: "bg-red-50",    color: "#DC2626" },
  sketchbook_update: { icon: BookOpen,     bg: "bg-purple-50", color: "#7C3AED" },
  system_alert:      { icon: AlertCircle,  bg: "bg-gray-50",   color: "#6B7280" },
};

// ── Single item ───────────────────────────────────────────────────────────────
const NotificationItem = ({ notification, brand, onRead, onDelete, onNavigate }) => {
  const cfg  = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.system_alert;
  const Icon = cfg.icon;

  const handleClick = () => {
    if (!notification.is_read) onRead(notification.id);
    if (notification.url)      onNavigate(notification.url);
  };

  return (
    <div
      onClick={handleClick}
      className={`flex items-start gap-3 px-4 py-3.5 cursor-pointer group border-b border-gray-50 last:border-0 transition-colors ${
        !notification.is_read ? "bg-[var(--brand-light,#6366F108)]" : "hover:bg-gray-50"
      }`}
    >
      {/* Icon */}
      <div className={`w-9 h-9 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
        <Icon size={15} style={{ color: cfg.color }} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-[13px] leading-snug ${!notification.is_read ? "font-bold" : "font-medium"} text-[#0F172A]`}>
            {notification.title}
          </p>
          {!notification.is_read && (
            <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ backgroundColor: brand }} />
          )}
        </div>
        <p className="text-[11px] text-[#8895A6] mt-0.5 leading-relaxed line-clamp-2">
          {notification.subtitle}
        </p>
        <p className="text-[10px] text-[#B0BAC9] mt-1 font-medium">
          {notification.created_at}
        </p>
      </div>

      {/* Delete on hover */}
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
        className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center rounded-lg hover:bg-red-50 flex-shrink-0 mt-0.5"
      >
        <Trash2 size={11} className="text-red-400" />
      </button>
    </div>
  );
};

// ── Bell with badge — exported separately so ArtistStudio can use it ──────────
export const NotificationBell = ({ brand = "#6366F1", unreadCount = 0, onClick }) => (
  <button
    onClick={onClick}
    className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors relative"
  >
    <Bell size={16} className="text-[#8895A6]" />
    {unreadCount > 0 && (
      <span
        className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white px-1"
        style={{ backgroundColor: brand }}
      >
        {unreadCount > 99 ? "99+" : unreadCount}
      </span>
    )}
  </button>
);

// ── Panel ─────────────────────────────────────────────────────────────────────
const NotificationPanel = ({ open, onClose, brand = "#6366F1", onUnreadCountChange }) => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const [loading, setLoading]             = useState(false);

  // Fetch when panel opens
  useEffect(() => {
    if (!open) return;
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/artist/notifications");
        setNotifications(res.data.notifications.data);
        setUnreadCount(res.data.unread_count);
        onUnreadCountChange?.(res.data.unread_count);
      } catch {
        toast.error("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [open]);

  // Lock scroll on mobile
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleRead = async (id) => {
    try {
      await axiosInstance.patch(`/artist/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
      const next = Math.max(0, unreadCount - 1);
      setUnreadCount(next);
      onUnreadCountChange?.(next);
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await axiosInstance.patch("/artist/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      onUnreadCountChange?.(0);
      toast.success("All marked as read");
    } catch { toast.error("Failed"); }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/artist/notifications/${id}`);
      const n = notifications.find((n) => n.id === id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (n && !n.is_read) {
        const next = Math.max(0, unreadCount - 1);
        setUnreadCount(next);
        onUnreadCountChange?.(next);
      }
    } catch { toast.error("Failed to delete"); }
  };

  const handleNavigate = (url) => { navigate(url); onClose(); };

  const unread = notifications.filter((n) => !n.is_read);
  const read   = notifications.filter((n) => n.is_read);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Slide-in panel from right */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[380px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-bold text-[#0F172A]">Notifications</h2>
            {unreadCount > 0 && (
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
                style={{ backgroundColor: brand }}
              >
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                style={{ color: brand }}
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors ml-1"
            >
              <X size={16} className="text-[#8895A6]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={24} className="animate-spin" style={{ color: brand }} />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${brand}12` }}
              >
                <Bell size={24} style={{ color: brand }} strokeWidth={1.5} />
              </div>
              <p className="text-[15px] font-bold text-[#0F172A] mb-2">All caught up!</p>
              <p className="text-[13px] text-[#8895A6] leading-relaxed">
                When someone follows you, likes your work or buys your sketchbook — it'll appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Unread */}
              {unread.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] font-bold text-[#8895A6] uppercase tracking-wider">
                      Unread · {unread.length}
                    </p>
                  </div>
                  {unread.map((n) => (
                    <NotificationItem
                      key={n.id} notification={n} brand={brand}
                      onRead={handleRead} onDelete={handleDelete} onNavigate={handleNavigate}
                    />
                  ))}
                </div>
              )}

              {/* Read */}
              {read.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] font-bold text-[#8895A6] uppercase tracking-wider">Earlier</p>
                  </div>
                  {read.map((n) => (
                    <NotificationItem
                      key={n.id} notification={n} brand={brand}
                      onRead={handleRead} onDelete={handleDelete} onNavigate={handleNavigate}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-3">
          <p className="text-[11px] text-[#B0BAC9] text-center">
            {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;