import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axiosInstance from '../api/axios';

const ChatContext = createContext();

// Compute display time in browser's LOCAL timezone from an ISO string
const localTime = (isoString) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Normalize a raw message from API to ensure consistent shape
const normalizeMsg = (m) => ({
    ...m,
    time_formatted: localTime(m.created_at),
});

export const useChat = () => {
    const ctx = useContext(ChatContext);
    if (!ctx) throw new Error('useChat must be used within ChatProvider');
    return ctx;
};

export const ChatProvider = ({ children }) => {
    const [isOpen, setIsOpen]                     = useState(false);
    const [conversations, setConversations]       = useState([]);
    const [activeConvId, setActiveConvId]         = useState(null);
    const [messages, setMessages]                 = useState([]);
    const [otherUser, setOtherUser]               = useState(null);
    const [unreadTotal, setUnreadTotal]           = useState(0);
    const [loadingConvs, setLoadingConvs]         = useState(false);
    const [loadingMsgs, setLoadingMsgs]           = useState(false);
    const [otherUserTyping, setOtherUserTyping]   = useState(false);
    const [activeBlockStatus, setActiveBlockStatus] = useState({ i_blocked_them: false, they_blocked_me: false });
    
    // Polling refs
    const activeConvPollRef = useRef(null);
    const typingPingRef = useRef(null);

    // ── Fetch conversations list ───────────────────────────────────────────
    const fetchConversations = useCallback(async () => {
        if (!localStorage.getItem('token')) return;
        try {
            setLoadingConvs(true);
            const res = await axiosInstance.get('/conversations');
            if (res.data.success) {
                setConversations(res.data.data);
            }
        } catch (e) {
            console.error('fetchConversations:', e);
        } finally {
            setLoadingConvs(false);
        }
    }, []);

    // ── Fetch unread count ─────────────────────────────────────────────────
    const fetchUnreadCount = useCallback(async () => {
        if (!localStorage.getItem('token')) return;
        try {
            const res = await axiosInstance.get('/conversations/unread-count');
            if (res.data.success) {
                setUnreadTotal(res.data.count);
            }
        } catch (e) { /* silent */ }
    }, []);

    // ── Fetch messages for a specific conversation ─────────────────────────
    const fetchMessages = useCallback(async (convId, isPolling = false) => {
        if (!localStorage.getItem('token')) return;
        if (!convId) return;
        if (!isPolling) setLoadingMsgs(true);
        try {
            const res = await axiosInstance.get(`/conversations/${convId}/messages`);
            if (res.data.success) {
                setMessages(res.data.data.map(normalizeMsg));
                setOtherUser(res.data.other_user);
                setOtherUserTyping(res.data.is_other_typing || false);
                setActiveBlockStatus(res.data.block_status || { i_blocked_them: false, they_blocked_me: false });
                
                // Update local conversation list if unread
                setConversations(prev => {
                    return prev.map(c => c.id === convId ? { ...c, unread_count: 0 } : c);
                });
                
                if (!isPolling) fetchUnreadCount();
            }
        } catch (e) {
            console.error('fetchMessages:', e);
        } finally {
            if (!isPolling) setLoadingMsgs(false);
        }
    }, [fetchUnreadCount]);

    // ── Open a specific conversation and start polling ────────────────────
    const openConversation = useCallback(async (convId) => {
        setActiveConvId(convId);
        await fetchMessages(convId, false);
        fetchUnreadCount();
    }, [fetchMessages, fetchUnreadCount]);

    // ── Start a new conversation with a user ──────────────────────────────
    const startConversation = useCallback(async (userId) => {
        const res = await axiosInstance.post('/conversations', { user_id: userId });
        if (res.data.success) {
            await fetchConversations();
            await openConversation(res.data.conversation_id);
            setIsOpen(true);
        }
        return res.data.conversation_id;
    }, [fetchConversations, openConversation]);

    // ── Send a message ─────────────────────────────────────────────────────
    const sendMessage = useCallback(async (content, replyToId = null, imageFile = null, audioFile = null) => {
        if (!activeConvId) return;
        if (!content?.trim() && !imageFile && !audioFile) return;

        let optimisticReply = null;
        if (replyToId) {
            const replyMsg = messages.find(m => m.id === replyToId);
            if (replyMsg) {
                optimisticReply = {
                    id: replyMsg.id,
                    content: replyMsg.is_deleted ? null : replyMsg.content,
                    image_url: replyMsg.image_url || null,
                    is_mine: replyMsg.is_mine,
                };
            }
        }

        // Create temporary local image preview URL
        const localImagePreview = imageFile ? URL.createObjectURL(imageFile) : null;

        // Optimistic update
        const optimistic = {
            id: `tmp-${Date.now()}`,
            content: content || null,
            image_url: localImagePreview,
            audio_url: audioFile ? URL.createObjectURL(audioFile) : null,
            is_mine: true,
            is_read: false,
            is_edited: false,
            is_deleted: false,
            reply_to: optimisticReply,
            created_at: new Date().toISOString(),
            time_formatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sender_id: null,
            _uploading: !!(imageFile || audioFile),
        };
        setMessages(prev => [...prev, optimistic]);

        try {
            const formData = new FormData();
            if (content?.trim()) formData.append('content', content);
            if (replyToId) formData.append('reply_to_id', replyToId);
            if (imageFile) formData.append('image', imageFile);
            if (audioFile) formData.append('audio', audioFile);

            const res = await axiosInstance.post(
                `/conversations/${activeConvId}/messages`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            if (res.data.success) {
                if (localImagePreview) URL.revokeObjectURL(localImagePreview);
                if (optimistic.audio_url) URL.revokeObjectURL(optimistic.audio_url);
                setMessages(prev => prev.map(m => m.id === optimistic.id ? normalizeMsg({ ...res.data.data, is_mine: true }) : m));
                setConversations(prev => prev.map(c =>
                    c.id === activeConvId
                        ? { ...c, last_message: { content: content || (audioFile ? '🎤 Audio' : '📷 Image'), created_at: 'just now', is_mine: true } }
                        : c
                ));
            }
        } catch (e) {
            if (localImagePreview) URL.revokeObjectURL(localImagePreview);
            if (optimistic.audio_url) URL.revokeObjectURL(optimistic.audio_url);
            setMessages(prev => prev.filter(m => m.id !== optimistic.id));
        }
    }, [activeConvId, messages]);

    // ── Edit a message ─────────────────────────────────────────────────────
    const editMessage = useCallback(async (msgId, newContent) => {
        if (!newContent.trim()) return;
        
        // Optimistic update
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: newContent, is_edited: true } : m));
        try {
            await axiosInstance.patch(`/messages/${msgId}`, { content: newContent });
            fetchConversations(); // update latest message preview if needed
        } catch(e) {
            console.error('editMessage:', e);
            fetchMessages(activeConvId, true); // Revert on fail
        }
    }, [activeConvId, fetchConversations, fetchMessages]);

    // ── Delete a message ───────────────────────────────────────────────────
    const deleteMessage = useCallback(async (msgId, mode = 'everyone') => {
        // Optimistic update
        if (mode === 'everyone') {
            setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: null, is_deleted: true } : m));
        } else {
            setMessages(prev => prev.filter(m => m.id !== msgId));
        }

        try {
            await axiosInstance.delete(`/messages/${msgId}`, { data: { mode } });
            fetchConversations();
        } catch(e) {
            console.error('deleteMessage:', e);
            fetchMessages(activeConvId, true); // Revert
        }
    }, [activeConvId, fetchConversations, fetchMessages]);

    // ── Bulk delete messages ───────────────────────────────────────────────
    const deleteBulkMessages = useCallback(async (msgIds, mode = 'everyone') => {
        // Optimistic update
        if (mode === 'everyone') {
            setMessages(prev => prev.map(m => msgIds.includes(m.id) ? { ...m, content: null, is_deleted: true } : m));
        } else {
            setMessages(prev => prev.filter(m => !msgIds.includes(m.id)));
        }

        try {
            await axiosInstance.post('/messages/bulk-delete', { ids: msgIds, mode });
            fetchConversations();
        } catch(e) {
            console.error('bulkDelete:', e);
            fetchMessages(activeConvId, true);
        }
    }, [activeConvId, fetchConversations, fetchMessages]);

    // ── Delete conversation ────────────────────────────────────────────────
    const deleteConversation = useCallback(async (convId) => {
        // Optimistic
        setConversations(prev => prev.filter(c => c.id !== convId));
        if (activeConvId === convId) {
            setActiveConvId(null);
            setMessages([]);
            setOtherUser(null);
        }
        try {
            await axiosInstance.delete(`/conversations/${convId}`);
            fetchUnreadCount();
        } catch(e) {
            console.error('deleteConversation:', e);
            fetchConversations();
        }
    }, [activeConvId, fetchConversations, fetchUnreadCount]);


    // ── Send Typing Ping ───────────────────────────────────────────────────
    const sendTypingPing = useCallback(async () => {
        if (!activeConvId) return;
        
        // Throttle to once every 2.5s
        if (typingPingRef.current && Date.now() - typingPingRef.current < 2500) return;
        
        typingPingRef.current = Date.now();
        try {
            await axiosInstance.post(`/conversations/${activeConvId}/typing`);
        } catch(e) {}
    }, [activeConvId]);

    // ── Block / Unblock ────────────────────────────────────────────────────
    const toggleBlock = useCallback(async (userId, shouldReport = false) => {
        setActiveBlockStatus(prev => ({ ...prev, i_blocked_them: true }));
        try {
            await axiosInstance.post(`/users/${userId}/block`, { report: shouldReport });
        } catch(e) {
            console.error('toggleBlock error', e);
        }
    }, []);

    const unblockUser = useCallback(async (userId) => {
        setActiveBlockStatus(prev => ({ ...prev, i_blocked_them: false }));
        try {
            await axiosInstance.post(`/users/${userId}/unblock`);
            return true;
        } catch(e) {
            console.error('unblockUser error', e);
            setActiveBlockStatus(prev => ({ ...prev, i_blocked_them: true }));
            return false;
        }
    }, []);
    
    // ── Toggle Reaction ────────────────────────────────────────────────────
    const toggleReaction = useCallback(async (msgId, emoji) => {
        // Optimistic update
        setMessages(prev => prev.map(m => {
            if (m.id !== msgId) return m;

            const existing = m.reactions?.find(r => r.emoji === emoji);
            let nextReactions = [...(m.reactions || [])];

            if (existing) {
                if (existing.me) {
                    // Remove my reaction
                    if (existing.count === 1) {
                        nextReactions = nextReactions.filter(r => r.emoji !== emoji);
                    } else {
                        nextReactions = nextReactions.map(r => 
                            r.emoji === emoji ? { ...r, count: r.count - 1, me: false } : r
                        );
                    }
                } else {
                    // Add my reaction to existing emoji counts
                    nextReactions = nextReactions.map(r => 
                        r.emoji === emoji ? { ...r, count: r.count + 1, me: true } : r
                    );
                }
            } else {
                // Completely new emoji for this message
                nextReactions.push({ emoji, count: 1, me: true });
            }
            return { ...m, reactions: nextReactions };
        }));

        try {
            await axiosInstance.post(`/messages/${msgId}/react`, { reaction: emoji });
        } catch(e) {
            console.error('toggleReaction:', e);
            fetchMessages(activeConvId, true); // Revert on fail
        }
    }, [activeConvId, fetchMessages]);

    // ── Panel open/close ──────────────────────────────────────────────────
    const openChat = useCallback(() => {
        setIsOpen(true);
        fetchConversations();
    }, [fetchConversations]);

    const closeChat = useCallback(() => {
        setIsOpen(false);
        setActiveConvId(null);
        setMessages([]);
        setOtherUser(null);
    }, []);

    // ── Poll for active conversation every 3s ─────────────────────────────
    useEffect(() => {
        if (activeConvId && isOpen) {
            activeConvPollRef.current = setInterval(() => {
                fetchMessages(activeConvId, true);
            }, 3000);
        } else {
            if (activeConvPollRef.current) clearInterval(activeConvPollRef.current);
        }
        
        return () => {
            if (activeConvPollRef.current) clearInterval(activeConvPollRef.current);
        };
    }, [activeConvId, isOpen, fetchMessages]);

    // ── Poll unread count + conversation list every 30s ───────────────────
    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(() => {
            fetchUnreadCount();
            if (isOpen && !activeConvId) {
                fetchConversations(); // Update list if open but no active chat
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [fetchUnreadCount, isOpen, activeConvId, fetchConversations]);

    return (
        <ChatContext.Provider value={{
            isOpen, conversations, activeConvId, messages, otherUser, otherUserTyping,
            unreadTotal, loadingConvs, loadingMsgs,
            openChat, closeChat, openConversation, startConversation, 
            sendMessage, editMessage, deleteMessage, deleteBulkMessages, deleteConversation, toggleReaction, sendTypingPing,
            fetchConversations, activeBlockStatus, toggleBlock, unblockUser
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export default ChatContext;
