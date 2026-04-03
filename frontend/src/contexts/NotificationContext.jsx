import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from "../api/axios";

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Fetch notifications
    const fetchNotifications = useCallback(async () => {
        if (!localStorage.getItem('token')) return;
        try {
            const response = await axiosInstance.get('/artist/notifications');
            if (response.data.success) {
                setNotifications(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    }, []);

    // Fetch unread count
    const fetchUnreadCount = useCallback(async () => {
        if (!localStorage.getItem('token')) return;
        try {
            const response = await axiosInstance.get('/artist/notifications/unread-count');
            if (response.data.success) {
                setUnreadCount(response.data.count);
            }
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
        }
    }, []);

    // Mark all as read
    const markAllAsRead = useCallback(async () => {
        try {
            await axiosInstance.patch('/artist/notifications/read-all');
            await fetchNotifications();
            await fetchUnreadCount();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    }, [fetchNotifications, fetchUnreadCount]);

    // Mark single as read
    const markAsRead = useCallback(async (id) => {
        try {
            await axiosInstance.patch(`/artist/notifications/${id}/read`);
            await fetchNotifications();
            await fetchUnreadCount();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }, [fetchNotifications, fetchUnreadCount]);

    // Delete notification
    const deleteNotification = useCallback(async (id) => {
        try {
            await axiosInstance.delete(`/artist/notifications/${id}`);
            await fetchNotifications();
            await fetchUnreadCount();
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    }, [fetchNotifications, fetchUnreadCount]);

    // Toggle dropdown
    const toggleDropdown = useCallback(() => {
        setIsOpen(prev => !prev);
    }, []);

    // Close dropdown
    const closeDropdown = useCallback(() => {
        setIsOpen(false);
    }, []);

    // Initial fetch
    useEffect(() => {
        fetchNotifications();
        fetchUnreadCount();
    }, [fetchNotifications, fetchUnreadCount]);

    // Polling every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchUnreadCount();
        }, 30000);

        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    // Refresh when dropdown opens
    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen, fetchNotifications]);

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
        refresh: fetchNotifications
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

export default NotificationContext;
