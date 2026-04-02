import React from "react";
import { useNotifications } from "../../hooks/useNotifications";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";

const Notifications = () => {
    const { notifications, markAllAsRead, markAsRead, deleteNotification } = useNotifications();
    const navigate = useNavigate();

    const getNotificationIcon = (type) => {
        const icons = {
            new_follower: (
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            follow: (
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            sketchbook_like: (
                <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ),
            like: (
                <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ),
            new_message: (
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            comment: (
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            reply: (
                <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
            ),
            new_post: (
                <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
            ),
            live: (
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8" />
                </svg>
            ),
            live_start: (
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8" />
                </svg>
            ),
            save: (
                <svg className="w-6 h-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                </svg>
            ),
            system_alert: (
                <svg className="w-6 h-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                </svg>
            ),
        };
        return icons[type] || icons.system_alert;
    };

    const getNotificationMessage = (notification) => {
        const { type, data } = notification;
        const fromUser = data?.from_user || 'Someone';
        
        const messages = {
            new_follower: `${fromUser} started following you`,
            follow: `${fromUser} started following you`,
            sketchbook_like: `${fromUser} liked your sketchbook`,
            like: `${fromUser} liked your sketchbook`,
            new_message: data?.is_reply ? `${fromUser} replied to your comment` : `${fromUser} commented: "${data?.message || 'Nice work!'}"`,
            comment: `${fromUser} commented: "${data?.comment || 'Nice work!'}"`,
            reply: `${fromUser} replied to your comment`,
            new_post: `New sketchbook from ${fromUser}`,
            live: `${fromUser} is live now 🔴`,
            live_start: `${fromUser} is live now 🔴`,
            save: `${fromUser} saved your sketchbook`,
            system_alert: data?.alert_type === 'new_post' ? `New sketchbook from ${fromUser}` : `${fromUser} saved your sketchbook`,
        };
        return messages[type] || 'New notification';
    };

    const handleNotificationClick = (notification) => {
        markAsRead(notification.id);
        const { type, data } = notification;
        if (type === 'new_follower' || type === 'follow') {
            navigate(`/artist/${data?.from_user_id}`);
        } else if (['sketchbook_like', 'like', 'new_message', 'comment', 'reply', 'save', 'new_post'].includes(type)) {
            navigate(`/sketchbook/${data?.sketchbook_id}`);
        } else if (type === 'system_alert') {
            navigate(`/sketchbook/${data?.sketchbook_id}`);
        } else if (type === 'live' || type === 'live_start') {
            navigate(`/live/${data?.live_session_id}`);
        }
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB]">
            <Header />
            <main className="max-w-3xl mx-auto px-4 pt-16 pb-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">Notifications <span className="text-[#6f63ff]">Center</span></h1>
                    <button
                        onClick={markAllAsRead}
                        className="text-[#6f63ff] hover:text-[#5a50e6] font-medium text-sm"
                    >
                        Mark all as read
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                            <svg className="w-24 h-24 text-gray-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            <p className="text-gray-500 text-lg font-medium mb-1">No notifications yet</p>
                            <p className="text-gray-400 text-sm">The more you do out there, the more you'll see in here.</p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={`group flex items-start gap-4 px-6 py-5 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
                                    !notification.is_read ? 'bg-blue-50/30' : ''
                                }`}
                            >
                                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                                    {getNotificationIcon(notification.type)}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-base text-gray-900 leading-relaxed">
                                        {getNotificationMessage(notification)}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {notification.created_at_human}
                                    </p>
                                </div>

                                {!notification.is_read && (
                                    <div className="flex-shrink-0 w-2.5 h-2.5 bg-[#6f63ff] rounded-full mt-2" />
                                )}

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteNotification(notification.id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
};

export default Notifications;
