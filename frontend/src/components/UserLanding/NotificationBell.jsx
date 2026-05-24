import React, { useEffect, useRef, useState } from 'react';
import { useNotifications } from "../../contexts/NotificationContext";
import { useNavigate } from 'react-router-dom';
import {
    getNotificationMessage,
    navigateFromNotification,
} from "../../utils/notificationHelpers";

function useMediaQuery(query) {
    const [matches, setMatches] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia(query).matches;
    });

    useEffect(() => {
        const mediaQuery = window.matchMedia(query);
        const handleChange = () => setMatches(mediaQuery.matches);
        handleChange();
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [query]);

    return matches;
}

const NotificationBell = ({ variant = 'desktop' }) => {
    const { 
        notifications, 
        unreadCount, 
        isOpen, 
        toggleDropdown, 
        closeDropdown,
        markAllAsRead, 
        markAsRead,
        deleteNotification,
        clearAllNotifications,
    } = useNotifications();
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const isDesktopViewport = useMediaQuery('(min-width: 1024px)');
    const isActiveInstance = variant === 'desktop' ? isDesktopViewport : !isDesktopViewport;

    useEffect(() => {
        if (!isOpen || !isActiveInstance) return undefined;

        const handlePointerDown = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                closeDropdown();
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                closeDropdown();
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, isActiveInstance, closeDropdown]);

    // Get notification icon based on type
    const getNotificationIcon = (notification) => {
        const { type, data } = notification;
        const icons = {
            new_follower: (
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            follow: (
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            sketchbook_like: (
                <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ),
            like: (
                <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ),
            new_message: (
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            comment: (
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            reply: (
                <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
            ),
            new_post: (
                <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
            ),
            live: (
                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8" />
                </svg>
            ),
            live_start: (
                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8" />
                </svg>
            ),
            save: (
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                </svg>
            ),
            sale_success: (
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            system_alert: (
                data?.icon === 'bell' ? (
                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                    </svg>
                )
            ),
        };
        return icons[type] || icons.system_alert;
    };

    const hasUnread = notifications.some((notification) => !notification.is_read);

    const handleMarkAsReadOnly = async (e, id) => {
        e.stopPropagation();
        await markAsRead(id);
    };

    const renderNotificationActions = (notification, size = 'sm') => {
        const iconClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
        const buttonClass = size === 'sm'
            ? 'p-1.5 rounded-md text-gray-400 hover:text-[#6f63ff] hover:bg-[#6f63ff]/10 transition-colors'
            : 'p-2 rounded-md text-gray-400 hover:text-[#6f63ff] hover:bg-[#6f63ff]/10 transition-colors';

        return (
            <div className="flex flex-shrink-0 items-start gap-0.5 mt-0.5">
                {!notification.is_read && (
                    <button
                        type="button"
                        title="Mark as read"
                        aria-label="Mark as read"
                        onClick={(e) => handleMarkAsReadOnly(e, notification.id)}
                        className={buttonClass}
                    >
                        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </button>
                )}
                <button
                    type="button"
                    title="Remove"
                    aria-label="Remove notification"
                    onClick={(e) => handleDelete(e, notification.id)}
                    className={`${buttonClass} hover:text-red-500 hover:bg-red-50`}
                >
                    <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        );
    };

    const renderNotificationRow = (notification, size = 'sm') => {
        const isLarge = size === 'lg';

        return (
            <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`group flex items-start gap-3 cursor-pointer transition-colors border-b border-gray-50 last:border-b-0 hover:bg-gray-50 ${
                    isLarge ? 'gap-4 px-6 py-5' : 'px-5 py-4'
                } ${!notification.is_read ? 'bg-blue-50/50' : ''}`}
            >
                <div className={`flex-shrink-0 rounded-full bg-gray-100 flex items-center justify-center ${
                    isLarge ? 'w-12 h-12' : 'w-10 h-10'
                }`}>
                    {getNotificationIcon(notification)}
                </div>

                <div className="flex-1 min-w-0">
                    <p className={`text-gray-900 leading-relaxed ${isLarge ? 'text-base mb-2' : 'text-sm'} ${
                        !notification.is_read ? 'font-medium' : ''
                    }`}>
                        {getNotificationMessage(notification)}
                    </p>
                    <p className={`text-gray-500 ${isLarge ? 'text-sm' : 'text-xs mt-1'}`}>
                        {notification.created_at_human}
                    </p>
                </div>

                {!notification.is_read && (
                    <div className={`flex-shrink-0 bg-[#6f63ff] rounded-full ${
                        isLarge ? 'w-3 h-3 mt-1' : 'w-2 h-2 mt-2'
                    }`} />
                )}

                {renderNotificationActions(notification, size)}
            </div>
        );
    };

    // Handle notification click
    const handleNotificationClick = async (notification) => {
        if (!notification.is_read) {
            await markAsRead(notification.id);
        }
        navigateFromNotification(navigate, notification);
        closeDropdown();
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        await deleteNotification(id);
    };

    const handleMarkAllAsRead = async (e) => {
        e.stopPropagation();
        await markAllAsRead();
    };

    const handleClearAll = async (e) => {
        e.stopPropagation();
        await clearAllNotifications();
    };

    const renderHeaderAction = () => {
        if (hasUnread) {
            return (
                <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="text-sm text-[#6f63ff] hover:text-[#5a50e6] font-medium transition-colors"
                >
                    Mark all as read
                </button>
            );
        }

        if (notifications.length > 0) {
            return (
                <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-sm text-gray-500 hover:text-red-500 font-medium transition-colors"
                >
                    Clear all
                </button>
            );
        }

        return null;
    };

    const renderEmptyState = () => (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <svg
                className="w-10 h-10 text-gray-300 mb-2"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
            </svg>
            <p className="text-sm font-medium text-gray-500">No notifications yet</p>
            <p className="mt-1 text-xs text-gray-400 max-w-[220px] leading-relaxed">
                The more you do out there, more you'll see in here.
            </p>
        </div>
    );

    return (
        <div className="relative z-50" ref={containerRef}>
            {/* Bell Button */}
            <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                onClick={toggleDropdown}
                className="relative p-2 rounded-full hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#6f63ff]/20"
            >
                <svg 
                    className="w-6 h-6 text-gray-700" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                >
                    <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
                    />
                </svg>
                
                {/* Unread Badge */}
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 animate-pulse">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown — only the visible header instance owns the panel */}
            {isOpen && isActiveInstance && (
                <>
                    {/* Backdrop — closes when clicking outside the panel */}
                    <div
                        className="fixed inset-0 z-40 bg-black/20 lg:bg-transparent"
                        onClick={closeDropdown}
                        aria-hidden="true"
                    />

                    {/* Dropdown Panel */}
                    <div
                        className="absolute right-0 mt-2 w-96 lg:w-[420px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden hidden lg:block"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                            {renderHeaderAction()}
                        </div>

                        {/* Notifications List */}
                        <div className="max-h-[400px] overflow-y-auto">
                            {notifications.length === 0 ? (
                                renderEmptyState()
                            ) : (
                                notifications.map((notification) => renderNotificationRow(notification))
                            )}
                        </div>
                    </div>

                    {/* Mobile Full-Screen Panel */}
                    <div
                        className="fixed inset-0 bg-white z-50 lg:hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Mobile Header */}
                        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
                                <div className="flex items-center gap-3">
                                    {renderHeaderAction()}
                                    <button
                                        type="button"
                                        onClick={closeDropdown}
                                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Mobile Notifications List */}
                        <div className="h-[calc(100dvh-72px)] overflow-y-auto">
                            {notifications.length === 0 ? (
                                renderEmptyState()
                            ) : (
                                notifications.map((notification) => renderNotificationRow(notification, 'lg'))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationBell;
