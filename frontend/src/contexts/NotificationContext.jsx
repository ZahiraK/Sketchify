import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import axiosInstance from "../api/axios";

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

function syncUnreadCount(setUnreadCount, value) {
    if (typeof value === 'number' && value >= 0) {
        setUnreadCount(value);
    }
}

function normalizeId(id) {
    const numeric = Number(id);
    return Number.isNaN(numeric) ? id : numeric;
}

function sameNotificationId(a, b) {
    return normalizeId(a) === normalizeId(b);
}

function normalizeNotification(notification) {
    return {
        ...notification,
        id: normalizeId(notification.id),
        is_read: notification.is_read === true
            || (notification.read_at != null && notification.read_at !== ''),
    };
}

export const NotificationProvider = ({ children }) => {
    const token = useSelector((state) => state.auth.token);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const fetchGenerationRef = useRef(0);
    const previousUnreadRef = useRef(0);

    const invalidatePendingFetches = useCallback(() => {
        fetchGenerationRef.current += 1;
    }, []);

    const fetchNotifications = useCallback(async () => {
        if (!token) return null;

        const requestGeneration = ++fetchGenerationRef.current;

        try {
            setLoading(true);
            const response = await axiosInstance.get('/artist/notifications');
            if (requestGeneration !== fetchGenerationRef.current) {
                return null;
            }
            if (response.data.success) {
                const items = (response.data.data ?? []).map(normalizeNotification);
                setNotifications(items);
                syncUnreadCount(setUnreadCount, response.data.unread_count);
                return response.data;
            }
        } catch (error) {
            if (requestGeneration === fetchGenerationRef.current) {
                console.error('Failed to fetch notifications:', error);
            }
        } finally {
            if (requestGeneration === fetchGenerationRef.current) {
                setLoading(false);
            }
        }
        return null;
    }, [token]);

    const fetchUnreadCount = useCallback(async () => {
        if (!token) return;
        try {
            const response = await axiosInstance.get('/artist/notifications/unread-count');
            if (response.data.success) {
                syncUnreadCount(setUnreadCount, response.data.count);
            }
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
        }
    }, [token]);

    const markAllAsRead = useCallback(async () => {
        const previousNotifications = notifications;
        const previousUnread = unreadCount;

        invalidatePendingFetches();
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnreadCount(0);

        try {
            const response = await axiosInstance.patch('/artist/notifications/read-all');
            syncUnreadCount(setUnreadCount, response.data?.unread_count ?? 0);
            return true;
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            setNotifications(previousNotifications);
            setUnreadCount(previousUnread);
            return false;
        }
    }, [notifications, unreadCount, invalidatePendingFetches]);

    const markAsRead = useCallback(async (rawId) => {
        const id = normalizeId(rawId);
        const target = notifications.find((n) => sameNotificationId(n.id, id));
        const wasUnread = Boolean(target && !target.is_read);

        if (!wasUnread) {
            return true;
        }

        invalidatePendingFetches();
        setNotifications((prev) =>
            prev.map((n) => (sameNotificationId(n.id, id) ? { ...n, is_read: true } : n)),
        );
        setUnreadCount((count) => Math.max(0, count - 1));

        try {
            const response = await axiosInstance.patch(`/artist/notifications/${id}/read`);
            syncUnreadCount(setUnreadCount, response.data?.unread_count);
            return true;
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
            await fetchNotifications();
            return false;
        }
    }, [notifications, fetchNotifications, invalidatePendingFetches]);

    const deleteNotification = useCallback(async (rawId) => {
        const id = normalizeId(rawId);
        let removedNotification = null;

        invalidatePendingFetches();
        setNotifications((prev) => {
            removedNotification = prev.find((n) => sameNotificationId(n.id, id)) ?? null;
            return prev.filter((n) => !sameNotificationId(n.id, id));
        });

        if (!removedNotification) {
            return false;
        }

        const wasUnread = !removedNotification.is_read;
        if (wasUnread) {
            setUnreadCount((count) => Math.max(0, count - 1));
        }

        try {
            const response = await axiosInstance.delete(`/artist/notifications/${id}`);
            syncUnreadCount(setUnreadCount, response.data?.unread_count);
            return true;
        } catch (error) {
            console.error('Failed to delete notification:', error);
            setNotifications((prev) => {
                if (prev.some((n) => sameNotificationId(n.id, id))) return prev;
                const next = [...prev, removedNotification];
                return next.sort(
                    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
                );
            });
            if (wasUnread) {
                setUnreadCount((count) => count + 1);
            }
            return false;
        }
    }, [invalidatePendingFetches]);

    const clearAllNotifications = useCallback(async () => {
        if (notifications.length === 0) {
            return true;
        }

        const previousNotifications = notifications;
        const previousUnread = unreadCount;

        invalidatePendingFetches();
        setNotifications([]);
        setUnreadCount(0);

        try {
            await Promise.all(
                previousNotifications.map((notification) =>
                    axiosInstance.delete(`/artist/notifications/${notification.id}`),
                ),
            );
            return true;
        } catch (error) {
            console.error('Failed to clear notifications:', error);
            setNotifications(previousNotifications);
            setUnreadCount(previousUnread);
            await fetchNotifications();
            return false;
        }
    }, [notifications, unreadCount, invalidatePendingFetches, fetchNotifications]);

    const toggleDropdown = useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    const closeDropdown = useCallback(() => {
        setIsOpen(false);
    }, []);

    useEffect(() => {
        if (!token) {
            setNotifications([]);
            setUnreadCount(0);
            previousUnreadRef.current = 0;
            return;
        }
        fetchUnreadCount();
    }, [token, fetchUnreadCount]);

    useEffect(() => {
        if (!token) return undefined;

        const poll = async () => {
            try {
                const response = await axiosInstance.get('/artist/notifications/unread-count');
                if (response.data.success) {
                    const nextCount = response.data.count ?? 0;
                    if (nextCount > previousUnreadRef.current) {
                        await fetchNotifications();
                    }
                    previousUnreadRef.current = nextCount;
                    syncUnreadCount(setUnreadCount, nextCount);
                }
            } catch (error) {
                console.error('Failed to fetch unread count:', error);
            }
        };

        poll();
        const interval = setInterval(poll, 30000);
        return () => clearInterval(interval);
    }, [token, fetchNotifications]);

    useEffect(() => {
        if (isOpen && token) {
            fetchNotifications();
        }
    }, [isOpen, token, fetchNotifications]);

    const value = {
        notifications,
        unreadCount,
        isOpen,
        loading,
        toggleDropdown,
        closeDropdown,
        markAllAsRead,
        markAsRead,
        deleteNotification,
        clearAllNotifications,
        refresh: fetchNotifications,
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

export default NotificationContext;
