import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useNavigate, useParams } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';
import { toast } from 'react-hot-toast';

/* ── Icons ─────────────────────────────────────────────────────────────── */
const BackIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
    </svg>
);
const HomeIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
);
const SendIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);
const PaperclipIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
);
const ChevronDownIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    </svg>
);
const MicIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
);
const StopIcon = () => (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <rect width="14" height="14" x="5" y="5" rx="2" />
    </svg>
);
const SearchIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);
const TrashIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);
const CloseIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const DoubleCheckIcon = ({ isRead }) => (
    <svg className={`h-3.5 w-3.5 inline-block ${isRead ? 'text-blue-400' : 'text-gray-400 opacity-70'}`} viewBox="0 0 16 10" fill="currentColor">
        <path d="M0 5l1.5-1.5 3.5 3.5 7-7L13.5 1.5 5 10 0 5z" />
        {isRead && <path d="M3 5l1.5-1.5 3.5 3.5 7-7L16.5 1.5 8 10 3 5z" opacity="0.7" />}
    </svg>
);
const EllipsisVerticalIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
    </svg>
);
const ReplyIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
    </svg>
);

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

const SUGGESTED_REPLIES = [
    "How can I know the price?",
    "Can I get more info?",
    "Is this still available?",
    "When is the live session?",
    "I love your work! 🎨"
];

/* ── Component ─────────────────────────────────────────────────────────── */
export default function ChatPage() {
    const {
        conversations, activeConvId, messages, otherUser, otherUserTyping,
        openConversation, sendMessage, editMessage, deleteMessage, deleteBulkMessages, 
        deleteConversation, toggleReaction, sendTypingPing, fetchConversations, loadingConvs, loadingMsgs,
        blockedUsers, toggleBlock, unblockUser, activeBlockStatus
    } = useChat();

    const { id } = useParams();
    const navigate = useNavigate();
    const [input, setInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [editingMsgId, setEditingMsgId] = useState(null);
    const [replyingToMsg, setReplyingToMsg] = useState(null);
    const [openOptionsId, setOpenOptionsId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null); 
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isMsgSearchOpen, setIsMsgSearchOpen] = useState(false);
    const [msgSearchQuery, setMsgSearchQuery] = useState('');
    const [contextMenu, setContextMenu] = useState(null);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedMsgIds, setSelectedMsgIds] = useState([]);
    const [deleteModal, setDeleteModal] = useState(null);
    const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
    const [msgFilter, setMsgFilter] = useState('all');
    const [showSafetyTips, setShowSafetyTips] = useState(false);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [showUnblockModal, setShowUnblockModal] = useState(false);
    const [isUnblocking, setIsUnblocking] = useState(false);
    const [shouldReport, setShouldReport] = useState(false);
    
    const isBlocked = activeBlockStatus.i_blocked_them || activeBlockStatus.they_blocked_me;

    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const timerRef = useRef(null);

    useEffect(() => { fetchConversations(); }, [fetchConversations]);

    useEffect(() => {
        if (id) openConversation(parseInt(id, 10));
        else openConversation(null);
    }, [id, openConversation]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        setSelectedImage(file);
        setImagePreviewUrl(URL.createObjectURL(file));
        e.target.value = '';
    };

    const clearImage = () => {
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        setSelectedImage(null);
        setImagePreviewUrl(null);
    };

    const handleUnblock = async () => {
        if (!otherUser?.id) return;
        setIsUnblocking(true);
        try {
            const success = await unblockUser(otherUser.id);
            if (success) {
                toast.success('Utilisateur débloqué avec succès');
                setShowUnblockModal(false);
            } else {
                toast.error('Échec du déblocage.');
            }
        } catch (e) {
            toast.error('Une erreur est survenue lors du déblocage.');
        } finally {
            setIsUnblocking(false);
        }
    };

    const clearAudio = () => {
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioBlob(null);
        setAudioUrl(null);
        setRecordingTime(0);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            const chunks = [];

            recorder.ondataavailable = (e) => chunks.push(e.data);
            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                setAudioBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
                stream.getTracks().forEach(t => t.stop());
            };

            mediaRecorderRef.current = recorder;
            recorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        } catch (e) {
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    const handleSend = (e) => {
        if (e) e.preventDefault();
        if (!input.trim() && !selectedImage && !audioBlob) return;

        if (editingMsgId) {
            editMessage(editingMsgId, input);
            setEditingMsgId(null);
            setInput('');
            return;
        }

        sendMessage(input, replyingToMsg?.id, selectedImage, audioBlob);
        setInput('');
        setReplyingToMsg(null);
        clearImage();
        clearAudio();
    };

    const handleBack = () => id ? navigate('/chat') : navigate('/user');

    const unreadChatsCount = conversations.filter(c => c.unread_count > 0).length;

    const filteredConversations = conversations.filter(c => {
        const matchesSearch = c.other_user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              c.other_user?.username?.toLowerCase().includes(searchTerm.toLowerCase());
        if (!matchesSearch) return false;
        if (msgFilter === 'unread') return c.unread_count > 0;
        return true;
    });

    const HighlightText = ({ text, highlight }) => {
        if (!highlight || !highlight.trim()) return <span>{text}</span>;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return (
            <span>
                {parts.map((part, i) => 
                    part.toLowerCase() === highlight.toLowerCase() 
                        ? <span key={i} className="bg-yellow-200 text-gray-900 font-bold px-0.5 rounded shadow-sm">{part}</span> 
                        : part
                )}
            </span>
        );
    };

    const handleContextMenu = (e, convId) => {
        e.preventDefault();
        setContextMenu({ x: e.pageX, y: e.pageY, convId });
    };

    const toggleMsgSelection = (msgId) => {
        setSelectedMsgIds(prev => 
            prev.includes(msgId) ? prev.filter(id => id !== msgId) : [...prev, msgId]
        );
    };

    const confirmDelete = (mode) => {
        if (deleteModal.isBulk) {
            deleteBulkMessages(selectedMsgIds, mode);
            setSelectionMode(false);
            setSelectedMsgIds([]);
        } else {
            deleteMessage(deleteModal.msgId, mode);
        }
        setDeleteModal(null);
    };

    const clearChat = () => {
        if (!messages.length) return;
        const currentMsgs = messages.filter(m => !m.is_deleted);
        if (currentMsgs.length === 0) return;
        
        const confirm = window.confirm("Effacer tout le contenu de cette discussion pour vous ?");
        if (confirm) {
            deleteBulkMessages(currentMsgs.map(m => m.id), 'me');
        }
        setIsHeaderMenuOpen(false);
    };

    return (
        <div className="flex bg-white w-full h-[100dvh] overflow-hidden">
            {/* ── LEFT: Conversation List ── */}
            <div className={`w-full md:w-[360px] md:min-w-[320px] flex-col border-r border-gray-100 bg-white ${id ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-5 border-b border-gray-100 bg-white sticky top-0 z-10 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-800">Messages</h2>
                    <button 
                        onClick={() => navigate('/user')}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                        title="Back to Home"
                    >
                        <HomeIcon />
                    </button>
                </div>

                {/* Filter Chips */}
                <div className="px-4 py-3 flex gap-2 overflow-x-auto hide-scrollbar bg-white">
                    <button 
                        onClick={() => setMsgFilter('all')} 
                        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${msgFilter === 'all' ? 'bg-indigo-50 text-[#6f63ff] border border-indigo-100' : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-gray-100'}`}
                    >
                        Toutes
                    </button>
                    <button 
                        onClick={() => setMsgFilter('unread')} 
                        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap ${msgFilter === 'unread' ? 'bg-indigo-50 text-[#6f63ff] border border-indigo-100' : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-gray-100'}`}
                    >
                        Non lues
                        {unreadChatsCount > 0 && (
                            <span className={`h-5 w-5 min-w-[20px] rounded-full flex items-center justify-center text-[10px] ${msgFilter === 'unread' ? 'bg-[#6f63ff] text-white shadow-sm' : 'bg-gray-200 text-gray-600'}`}>
                                {unreadChatsCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Search Bar */}
                <div className="px-4 py-2 border-b border-gray-100 bg-white">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                            <SearchIcon />
                        </span>
                        <input
                            id="chat-search-input"
                            type="text"
                            placeholder="Rechercher des discussions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#6f63ff]/20 outline-none focus:bg-white transition-all"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto" onClick={() => setContextMenu(null)}>
                    {loadingConvs ? (
                        <div className="p-8 text-center text-gray-400">Loading conversations...</div>
                    ) : filteredConversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400 px-6 text-center">
                            <p className="mb-4">{searchTerm ? 'No matches found.' : 'No messages yet.'}</p>
                            {!searchTerm && <button onClick={() => navigate('/user')} className="px-6 py-2 bg-[#6f63ff] text-white rounded-full hover:bg-[#5b51d8] transition-colors">Browse Artists</button>}
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {filteredConversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => navigate(`/chat/${conv.id}`)}
                                    onContextMenu={(e) => handleContextMenu(e, conv.id)}
                                    className={`w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left ${parseInt(id) === conv.id ? 'bg-indigo-50' : ''}`}
                                >
                                    <div className="relative flex-shrink-0">
                                        <div className="h-13 w-13 h-[52px] w-[52px] rounded-full overflow-hidden bg-[#6f63ff] flex items-center justify-center text-white text-xl font-bold">
                                            {conv.other_user?.avatar
                                                ? <img src={getImageUrl(conv.other_user.avatar)} alt={conv.other_user.name} className="h-full w-full object-cover" />
                                                : conv.other_user?.username?.charAt(0).toUpperCase()
                                            }
                                        </div>
                                        {conv.unread_count > 0 && (
                                            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-[#6f63ff] border-2 border-white rounded-full text-[10px] text-white flex items-center justify-center font-bold px-1 shadow-sm">
                                                {conv.unread_count > 99 ? '99+' : conv.unread_count}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                            <span className="font-semibold text-gray-800 text-[15px] truncate pr-2">{conv.other_user?.name}</span>
                                            <span className="text-xs text-gray-400 whitespace-nowrap">{conv.last_message?.created_at || ''}</span>
                                        </div>
                                        <div className={`text-sm truncate flex items-center gap-1.5 ${conv.unread_count > 0 ? 'text-gray-800 font-bold' : 'text-gray-500 font-medium opacity-80'}`}>
                                            {conv.last_message ? (
                                                conv.last_message.is_deleted ? (
                                                    <span className="italic flex items-center gap-1 opacity-60">
                                                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                                                        {conv.last_message.is_mine ? 'Vous avez supprimé ce message' : 'Message supprimé'}
                                                    </span>
                                                ) : (
                                                    <>
                                                        {conv.last_message.is_mine && <span className="opacity-60 flex-shrink-0">Vous:</span>}
                                                        {conv.last_message.image_url && <span className="flex-shrink-0">📷 Photo</span>}
                                                        {conv.last_message.audio_url && <span className="flex-shrink-0">🎤 Vocal</span>}
                                                        <span className="truncate">{conv.last_message.content}</span>
                                                    </>
                                                )
                                            ) : (
                                                <span className="italic opacity-60">Nouvelle discussion</span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ── RIGHT: Active Chat ── */}
            <div className={`flex-1 flex-col overflow-hidden bg-[#f0f2f5] ${(!id && !otherUser) ? 'hidden md:flex' : 'flex'}`}>
                {(!id && !otherUser) ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-[#f0f2f5]">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-5 shadow-sm">
                            <svg className="w-10 h-10 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Sketchify Messages</h3>
                        <p className="text-sm mt-1 text-gray-400">Select a conversation to start chatting.</p>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div className="flex items-center gap-3 px-5 py-3 bg-white border-b border-gray-100 flex-shrink-0 shadow-sm z-10">
                            <button onClick={handleBack} className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors md:hidden">
                                <BackIcon />
                            </button>
                            {otherUser && (
                                <div className="h-10 w-10 rounded-full overflow-hidden bg-[#6f63ff] flex items-center justify-center text-white font-bold flex-shrink-0">
                                    {otherUser.avatar
                                        ? <img src={getImageUrl(otherUser.avatar)} alt={otherUser.name} className="h-full w-full object-cover" />
                                        : otherUser.username.charAt(0).toUpperCase()
                                    }
                                </div>
                            )}
                            <div>
                                <p className="font-semibold text-gray-800 leading-tight">{otherUser?.name || 'Chat'}</p>
                                {otherUser && <p className="text-xs text-gray-500">@{otherUser.username}</p>}
                            </div>

                            {activeConvId && isMsgSearchOpen && (
                                <div className="ml-4 flex-1 max-w-md animate-in slide-in-from-left-4">
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                                            <SearchIcon />
                                        </span>
                                        <input 
                                            autoFocus
                                            type="text"
                                            placeholder="Chercher des messages..."
                                            value={msgSearchQuery}
                                            onChange={(e) => setMsgSearchQuery(e.target.value)}
                                            className="w-full bg-gray-100 border-none rounded-xl py-2.5 pl-10 pr-10 text-sm font-medium focus:ring-2 focus:ring-[#6f63ff]/20 outline-none"
                                        />
                                        <button 
                                            onClick={() => { setIsMsgSearchOpen(false); setMsgSearchQuery(''); }}
                                            className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <CloseIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="ml-auto flex items-center gap-2">
                                {!isMsgSearchOpen && (
                                    <button 
                                        onClick={() => setIsMsgSearchOpen(true)}
                                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                                        title="Search messages"
                                    >
                                        <SearchIcon />
                                    </button>
                                )}
                                <button 
                                    onClick={() => { setSelectionMode(!selectionMode); setSelectedMsgIds([]); }}
                                    className={`p-2 rounded-lg transition-colors ${selectionMode ? 'bg-indigo-100 text-[#6f63ff]' : 'hover:bg-gray-100 text-gray-500'}`}
                                    title="Select messages"
                                >
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </button>
                                {selectionMode && selectedMsgIds.length > 0 && (
                                    <button 
                                        onClick={() => setDeleteModal({ isBulk: true })}
                                        className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                                        title="Delete selected"
                                    >
                                        <TrashIcon />
                                    </button>
                                )}

                                {/* Ellipsis Menu */}
                                <div className="relative">
                                    <button 
                                        onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
                                        className={`p-2 rounded-full transition-colors ${isHeaderMenuOpen ? 'bg-gray-100 text-gray-800' : 'hover:bg-gray-100 text-gray-500'}`}
                                    >
                                        <EllipsisVerticalIcon />
                                    </button>

                                    {isHeaderMenuOpen && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setIsHeaderMenuOpen(false)}></div>
                                            <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-[1000] animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                                <button 
                                                    onClick={() => { otherUser && navigate(`/profile/${otherUser.username}`); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-700 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                                    Infos du contact
                                                </button>
                                                <button 
                                                    onClick={() => { setIsMsgSearchOpen(true); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-700 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                                    Rechercher
                                                </button>
                                                <button 
                                                    onClick={() => { setIsHeaderMenuOpen(false); if(activeBlockStatus.i_blocked_them) setShowUnblockModal(true); else setShowBlockModal(true); }}
                                                    className={`w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium flex items-center gap-3 ${activeBlockStatus.i_blocked_them ? 'text-green-600' : 'text-red-600'}`}
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                                                    {activeBlockStatus.i_blocked_them ? 'Débloquer cet utilisateur' : 'Bloquer cet utilisateur'}
                                                </button>
                                                <button 
                                                    onClick={() => { setSelectionMode(!selectionMode); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-700 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                                    Sélectionner des messages
                                                </button>
                                                <div className="h-px bg-gray-50 my-1 mx-2"></div>
                                                <button 
                                                    onClick={clearChat}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm font-medium text-red-500 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    Effacer la discussion
                                                </button>
                                                <button 
                                                    onClick={() => { deleteConversation(activeConvId); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-red-600 flex items-center gap-3"
                                                >
                                                    <TrashIcon />
                                                    Supprimer la discussion
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-4 space-y-2">
                            {/* Safety Banner */}
                            <div className="bg-white border border-gray-100 rounded-3xl p-6 text-center shadow-sm mb-8 mx-auto max-w-2xl animate-in fade-in slide-in-from-top-4 duration-700">
                                <div className="flex items-center justify-center gap-2 text-gray-800 font-bold text-xs mb-2 uppercase tracking-widest">
                                    <svg className="h-5 w-5 text-[#6f63ff]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.9L10 .3l7.834 4.6a1 1 0 01.5 1.175l-2.433 9.467a1 1 0 01-1.071.742L10 15.353l-4.83.93a1 1 0 01-1.07-.741l-2.434-9.467a1 1 0 01.5-1.175zM10 2.05L3.63 5.8 5.66 13.7l4.34-.84 4.34.84 2.03-7.9L10 2.05z" clipRule="evenodd" /></svg>
                                    WE HAVE YOUR BACK
                                </div>
                                <p className="text-sm text-gray-500 font-medium max-w-lg mx-auto leading-relaxed">
                                    For added safety and your protection, keep payments and communications within Sketchify. <button onClick={() => setShowSafetyTips(true)} className="text-[#6f63ff] hover:underline transition-all font-bold">Learn more</button>
                                </p>
                            </div>

                            {loadingMsgs ? (
                                <div className="text-center text-gray-400 py-12">Loading messages...</div>
                            ) : messages.length === 0 ? (
                                <div className="text-center text-gray-400 py-12">Say hi to start the conversation! 👋</div>
                            ) : (
                                <div className="space-y-6">
                                    {messages
                                        .filter(m => !msgSearchQuery || (m.content && m.content.toLowerCase().includes(msgSearchQuery.toLowerCase())))
                                        .map(msg => (
                                    <div key={msg.id} className={`flex ${msg.is_mine ? 'justify-end' : 'justify-start'} group mb-2`}>
                                        {selectionMode && (
                                            <div className="flex items-center px-2">
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedMsgIds.includes(msg.id)}
                                                    onChange={() => toggleMsgSelection(msg.id)}
                                                    className="w-4 h-4 rounded border-gray-300 text-[#6f63ff] focus:ring-[#6f63ff]"
                                                />
                                            </div>
                                        )}
                                        <div className={`max-w-[70%] md:max-w-[55%] rounded-2xl px-3 py-2 relative flex flex-col shadow-sm ${
                                            msg.is_mine
                                                ? 'bg-[#6f63ff] text-white rounded-br-sm'
                                                : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'
                                        }`}>
                                            {/* Reply Context */}
                                            {!msg.is_deleted && msg.reply_to && (
                                                <div className={`mb-1 py-0.5 px-2 rounded-xl border-l-4 opacity-100 shadow-sm ${msg.is_mine ? 'bg-black/10 border-white text-white' : 'bg-indigo-50 border-[#6f63ff] text-indigo-900 font-medium'}`}>
                                                    <p className="font-bold text-[8px] truncate leading-none mb-0.5">{msg.reply_to.is_mine ? 'You' : otherUser?.name}</p>
                                                    <p className="text-[10px] truncate opacity-90 leading-tight">{msg.reply_to.content || (msg.reply_to.image_url ? '📷 Image' : (msg.reply_to.audio_url ? '🎤 Audio' : <em>Deleted</em>))}</p>
                                                </div>
                                            )}

                                            {/* Image */}
                                            {!msg.is_deleted && msg.image_url && (
                                                <div className="mb-1.5 rounded-xl overflow-hidden relative">
                                                    <img
                                                        src={getImageUrl(msg.image_url)}
                                                        alt="sent image"
                                                        className="max-w-full max-h-72 object-cover rounded-xl"
                                                        onError={(e) => { e.target.style.display = 'none'; }}
                                                    />
                                                    {msg._uploading && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl">
                                                            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Audio */}
                                            {!msg.is_deleted && msg.audio_url && (
                                                <div className="mb-1.5 min-w-[200px]">
                                                    <audio src={getImageUrl(msg.audio_url)} controls className={`h-8 scale-90 origin-left ${msg.is_mine ? 'brightness-125' : ''}`} />
                                                </div>
                                            )}

                                            {/* Text content */}
                                            {(msg.is_deleted || msg.content) && (
                                                <p className={`text-[14.5px] leading-relaxed break-words ${msg.is_deleted ? 'italic opacity-60 text-sm' : ''}`}>
                                                    {msg.is_deleted ? '🚫 You deleted this message' : (
                                                        <HighlightText text={msg.content || ''} highlight={msgSearchQuery} />
                                                    )}
                                                </p>
                                            )}

                                            {/* Time + ticks */}
                                            <div className="flex items-center justify-end gap-1 mt-1">
                                                {msg.is_edited && !msg.is_deleted && <span className="text-[10px] opacity-60 italic">edited</span>}
                                                <span className={`text-[10px] ${msg.is_mine ? 'text-indigo-200' : 'text-gray-400'}`}>{msg.time_formatted || ''}</span>
                                                {msg.is_mine && !msg.is_deleted && <DoubleCheckIcon isRead={msg.is_read} />}
                                            </div>

                                            {/* Reactions Display */}
                                            {msg.reactions && msg.reactions.length > 0 && (
                                                <div className={`absolute -bottom-3 ${msg.is_mine ? 'right-2' : 'left-2'} flex flex-wrap gap-1 z-10`}>
                                                    {msg.reactions.map(r => (
                                                        <button 
                                                            key={r.emoji}
                                                            onClick={(e) => { e.stopPropagation(); toggleReaction(msg.id, r.emoji); }}
                                                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs shadow-sm border transition-all ${
                                                                r.me ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <span>{r.emoji}</span>
                                                            {r.count > 1 && <span className="font-bold">{r.count}</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Action group (Options + Reaction Picker) */}
                                            {!selectionMode && (
                                                <>
                                                    {!msg.is_deleted && (
                                                        <div className={`absolute -top-4 ${msg.is_mine ? 'right-0' : 'left-0'} flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20`}>
                                                            <div className="bg-white border border-gray-100 shadow-lg rounded-full px-2 py-1 flex items-center gap-1.5 mb-1">
                                                                {REACTION_EMOJIS.map(emoji => (
                                                                    <button 
                                                                        key={emoji}
                                                                        onClick={() => toggleReaction(msg.id, emoji)}
                                                                        className="hover:scale-125 transition-transform text-[16px] leading-none p-0.5"
                                                                    >
                                                                        {emoji}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className="absolute top-1 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center gap-1 text-[#6f63ff]">
                                                        {!msg.is_deleted && (
                                                            <button 
                                                                onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); }}
                                                                className={`p-1 rounded-full hover:bg-black/10 transition-colors ${msg.is_mine ? 'text-white/80' : 'text-indigo-600'}`}
                                                                title="Reply"
                                                            >
                                                                <ReplyIcon />
                                                            </button>
                                                        )}
                                                        
                                                        <div className="relative">
                                                            <button
                                                                onClick={() => setOpenOptionsId(openOptionsId === msg.id ? null : msg.id)}
                                                                className={`p-0.5 rounded-full hover:bg-black/10 transition-colors ${msg.is_mine ? 'text-white/80' : 'text-indigo-600'}`}
                                                            >
                                                                <ChevronDownIcon />
                                                            </button>
                                                            {openOptionsId === msg.id && (
                                                                <div className="absolute top-full mt-1 right-0 bg-white shadow-xl rounded-xl border border-gray-100 w-32 py-1 z-[1000] text-[14px] font-medium text-gray-700">
                                                                    {!msg.is_deleted && <button onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Reply</button>}
                                                                    {msg.is_mine && !msg.is_deleted && !msg.image_url && !msg.audio_url && (
                                                                        <button onClick={() => { setEditingMsgId(msg.id); setInput(msg.content || ''); setReplyingToMsg(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Edit</button>
                                                                    )}
                                                                    <button onClick={() => { setDeleteModal({ msgId: msg.id }); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500">Delete</button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    ))}
                                </div>
                            )}

                            {/* Typing indicator */}
                            {otherUserTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 shadow-sm border border-gray-100">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                         {/* Context Menu for Conversations */}
                         {contextMenu && (
                            <div 
                                className="fixed z-[100] bg-white shadow-2xl rounded-xl border border-gray-100 py-1 w-48 text-sm font-medium text-gray-700"
                                style={{ top: contextMenu.y, left: contextMenu.x }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button 
                                    onClick={() => { deleteConversation(contextMenu.convId); setContextMenu(null); }}
                                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-red-500 flex items-center gap-2"
                                >
                                    <TrashIcon />
                                    Delete Conversation
                                </button>
                                <button 
                                    onClick={() => setContextMenu(null)}
                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-t border-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}

                        {/* Bulk Selection Toolbar */}
                        {selectionMode && (
                            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-white shadow-2xl border border-gray-100 rounded-2xl px-6 py-3 flex items-center gap-6 z-30 animate-in fade-in slide-in-from-bottom-4">
                                <span className="text-sm font-bold text-gray-700">{selectedMsgIds.length} selected</span>
                                <div className="h-4 w-px bg-gray-200"></div>
                                <div className="flex items-center gap-3">
                                    <button 
                                        disabled={selectedMsgIds.length === 0}
                                        onClick={() => setDeleteModal({ isBulk: true })}
                                        className="text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-bold disabled:opacity-30 flex items-center gap-2"
                                    >
                                        <TrashIcon /> Delete
                                    </button>
                                    <button 
                                        onClick={() => { setSelectionMode(false); setSelectedMsgIds([]); }}
                                        className="text-gray-500 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm font-bold"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Delete Modal (Me vs Everyone) */}
                        {deleteModal && (
                            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
                                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Message?</h3>
                                        <p className="text-gray-500 mb-6 text-sm">
                                            {deleteModal.isBulk 
                                                ? `Are you sure you want to delete ${selectedMsgIds.length} messages?` 
                                                : "How would you like to delete this message?"}
                                        </p>
                                        <div className="space-y-2">
                                            <button 
                                                onClick={() => confirmDelete('me')}
                                                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors"
                                            >
                                                Delete for me
                                            </button>
                                            <button 
                                                onClick={() => confirmDelete('everyone')}
                                                className="w-full py-3 bg-[#6f63ff] hover:bg-[#5b51d8] text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-colors"
                                            >
                                                Delete for everyone
                                            </button>
                                            <button 
                                                onClick={() => setDeleteModal(null)}
                                                className="w-full py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* Input Area */}
                        <div className="bg-white border-t border-gray-100 px-4 pb-4 pt-3 flex flex-col gap-2 flex-shrink-0">

                            {/* Reply / Edit banner */}
                            {(replyingToMsg || editingMsgId) && !isRecording && (
                                <div className="flex items-center justify-between px-3 py-2 bg-indigo-50 border-l-4 border-[#6f63ff] rounded-r-xl">
                                    <div className="overflow-hidden">
                                        <p className="text-[#6f63ff] text-xs font-bold">{editingMsgId ? 'Edit Message' : `Replying to ${replyingToMsg?.is_mine ? 'yourself' : otherUser?.name}`}</p>
                                        <p className="text-gray-600 text-sm truncate opacity-80">{editingMsgId ? input : (replyingToMsg?.content || '📷 Image')}</p>
                                    </div>
                                    <button onClick={() => { setReplyingToMsg(null); setEditingMsgId(null); setInput(''); }} className="p-1 hover:bg-indigo-100 rounded-full text-gray-500 ml-2">
                                        <CloseIcon />
                                    </button>
                                </div>
                            )}

                            {/* Image preview */}
                            {imagePreviewUrl && !isRecording && (
                                <div className="relative inline-block w-20 h-20 mb-2">
                                    <img src={imagePreviewUrl} alt="preview" className="w-20 h-20 object-cover rounded-2xl border-2 border-[#6f63ff]" />
                                    <button onClick={clearImage} className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-red-500 text-white rounded-full text-xs hover:bg-red-600 shadow-lg">✕</button>
                                </div>
                            )}

                            {/* Audio preview */}
                            {audioUrl && !isRecording && (
                                <div className="flex items-center gap-3 bg-indigo-50 p-3 rounded-2xl mb-2 border border-indigo-100 animate-in slide-in-from-left-4">
                                    <div className="w-10 h-10 bg-[#6f63ff] rounded-full flex items-center justify-center text-white">
                                        <MicIcon />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-[#6f63ff]">Audio Message</p>
                                        <audio src={audioUrl} controls className="h-8 max-w-[200px]" />
                                    </div>
                                    <button onClick={clearAudio} className="text-red-500 p-2 hover:bg-red-100 rounded-full transition-colors">
                                        <TrashIcon />
                                    </button>
                                </div>
                            )}

                            {/* Suggested Replies - Only for new conversations */}
                            {messages.length == 0 && !isRecording && !input && !replyingToMsg && !editingMsgId && (
                                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                                    {SUGGESTED_REPLIES.map((reply, i) => (
                                        <button 
                                            key={i} 
                                            onClick={() => sendMessage(reply)} 
                                            className="whitespace-nowrap px-4 py-2 bg-white hover:bg-indigo-50 hover:text-[#6f63ff] text-gray-700 text-[13px] rounded-full border border-gray-200 transition-all font-semibold flex-shrink-0 shadow-sm active:scale-95"
                                        >
                                            {reply}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Input area or Blocked Footer */}
                            {!activeBlockStatus.i_blocked_them ? (
                                <div className="flex flex-col gap-2">
                                    {activeBlockStatus.they_blocked_me && (
                                        <div className="mx-4 text-[10px] text-red-500 font-medium flex items-center gap-1 opacity-80">
                                            <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                            Cette personne n'est pas disponible pour le moment.
                                        </div>
                                    )}
                                    <form onSubmit={handleSend} className="flex items-end gap-3 animate-in fade-in duration-500">
                                        {!isRecording ? (
                                            <>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageSelect}
                                                    className="hidden"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="p-3 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-[#6f63ff] transition-colors flex-shrink-0"
                                                    title="Attach image"
                                                >
                                                    <PaperclipIcon />
                                                </button>
                                            </>
                                        ) : (
                                            <div className="p-3 text-red-500 animate-pulse font-mono font-bold text-sm flex items-center gap-2">
                                                <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                                                {formatTime(recordingTime)}
                                            </div>
                                        )}

                                        <div className="flex-1 bg-gray-50 rounded-2xl border border-gray-100 focus-within:border-[#6f63ff] focus-within:ring-2 focus-within:ring-[#6f63ff]/10 transition-all overflow-hidden relative">
                                            <textarea
                                                value={input}
                                                onChange={(e) => { 
                                                    setInput(e.target.value); 
                                                    if (e.target.value) sendTypingPing(); 
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key == 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSend();
                                                    }
                                                }}
                                                disabled={isRecording}
                                                placeholder={isRecording ? "Recording..." : "Type a message..."}
                                                className="w-full bg-transparent px-4 py-4 text-[15px] max-h-32 min-h-[56px] outline-none resize-none hide-scrollbar"
                                                rows={1}
                                            />
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {!input.trim() && !selectedImage && !audioBlob && (
                                                <button
                                                    type="button"
                                                    onClick={isRecording ? stopRecording : startRecording}
                                                    className={`p-4 rounded-2xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                                    title={isRecording ? "Stop Recording" : "Record Audio"}
                                                >
                                                    {isRecording ? <StopIcon /> : <MicIcon />}
                                                </button>
                                            )}

                                            {(input.trim() || selectedImage || audioBlob) && !isRecording && (
                                                <button 
                                                    type="submit"
                                                    className="p-4 bg-[#6f63ff] text-white rounded-2xl hover:bg-[#5b51d8] shadow-lg shadow-[#6f63ff]/20 transition-all active:scale-95"
                                                >
                                                    <SendIcon />
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3 py-4 bg-white rounded-[32px] border border-gray-100 shadow-xl shadow-indigo-500/5 p-4 animate-in slide-in-from-bottom-6 duration-500">
                                    <div className="bg-indigo-50/50 backdrop-blur-sm px-4 py-1.5 rounded-xl text-[12px] text-indigo-900 border border-indigo-100/50 shadow-sm text-center max-w-sm flex items-center justify-center gap-2 font-medium">
                                        {activeBlockStatus.i_blocked_them 
                                            ? (activeBlockStatus.they_blocked_me 
                                                ? "Vous vous êtes bloqués mutuellement."
                                                : `Vous avez bloqué ${otherUser?.name || 'cette personne'}.`)
                                            : "Cette personne n'est pas disponible pour le moment."
                                        }
                                    </div>
                                    <div className={`grid ${activeBlockStatus.i_blocked_them ? 'grid-cols-2' : 'grid-cols-1'} w-full gap-3 max-w-sm`}>
                                        <button 
                                            onClick={() => deleteConversation(activeConvId)}
                                            className="group relative flex flex-col items-center justify-center py-3 bg-white hover:bg-red-50 text-red-500 rounded-[20px] border border-gray-100 transition-all active:scale-[0.98] overflow-hidden shadow-sm"
                                        >
                                            <div className="mb-1 p-1.5 bg-red-50 group-hover:bg-red-100 rounded-lg text-red-500 transition-colors">
                                                <TrashIcon className="w-4 h-4" />
                                            </div>
                                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Supprimer</span>
                                        </button>
                                        
                                        {activeBlockStatus.i_blocked_them && (
                                            <button 
                                                onClick={() => setShowUnblockModal(true)}
                                                disabled={isUnblocking}
                                                className="group relative flex flex-col items-center justify-center py-3 bg-white hover:bg-indigo-50 text-[#6f63ff] rounded-[20px] border border-gray-100 transition-all active:scale-[0.98] overflow-hidden shadow-sm disabled:opacity-50"
                                            >
                                                <div className="mb-1 p-1.5 bg-indigo-50 group-hover:bg-indigo-100 rounded-lg text-[#6f63ff] transition-colors font-bold text-[10px]">
                                                    {isUnblocking ? "..." : "UN"}
                                                </div>
                                                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                                                    {isUnblocking ? "En cours..." : "Débloquer"}
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-gray-400 font-medium text-center">
                                        {activeBlockStatus.i_blocked_them 
                                            ? "Appuyez sur débloquer pour reprendre la discussion"
                                            : "Vous ne pouvez pas envoyer de messages à ce compte pour le moment."
                                        }
                                    </p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Block Confirmation Modal (WhatsApp Style) */}
            {showBlockModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 text-center">
                            <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400 border border-gray-100">
                                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                            </div>
                            
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">Bloquer {otherUser?.name} ?</h3>
                            <p className="text-gray-500 text-[15px] leading-relaxed mb-8">
                                Cette personne ne pourra pas vous envoyer de messages ou vous appeler. Elle ne saura pas que vous l'avez bloquée ou signalée.
                            </p>

                            <div className="flex items-start gap-4 text-left p-4 bg-gray-50 rounded-2xl mb-8 cursor-pointer group hover:bg-indigo-50 transition-colors" onClick={() => setShouldReport(!shouldReport)}>
                                <div className="pt-1">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${shouldReport ? 'bg-[#6f63ff] border-[#6f63ff]' : 'border-gray-300 group-hover:border-gray-400'}`}>
                                        {shouldReport && <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800 text-[15px]">Signaler à Sketchify</p>
                                    <p className="text-xs text-gray-500 leading-snug">Les 5 derniers messages de cette discussion seront envoyés à Sketchify. <span className="text-[#6f63ff] font-medium">En savoir plus</span></p>
                                </div>
                            </div>

                            <div className="flex justify-end items-center gap-8 font-bold text-[15px]">
                                <button onClick={() => setShowBlockModal(false)} className="text-[#6f63ff] hover:text-[#5b51d8] transition-colors uppercase tracking-wide">Annuler</button>
                                <button 
                                    onClick={() => { toggleBlock(otherUser.id, shouldReport); setShowBlockModal(false); }} 
                                    className="text-[#6f63ff] hover:text-[#5b51d8] transition-colors uppercase tracking-wide"
                                >
                                    Bloquer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Unblock Confirmation Modal */}
            {showUnblockModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 text-center">
                            <div className="w-14 h-14 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 text-[#6f63ff] border border-indigo-100 shadow-sm">
                                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            </div>
                            
                            <h3 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Débloquer {otherUser?.name} ?</h3>
                            <p className="text-gray-500 text-[15px] leading-relaxed mb-8">
                                Voulez-vous vraiment débloquer cet utilisateur ? Vous pourrez à nouveau lui envoyer des messages et voir son activité.
                            </p>

                            <div className="flex justify-end items-center gap-8 font-bold text-[15px]">
                                <button 
                                    onClick={() => setShowUnblockModal(false)} 
                                    disabled={isUnblocking}
                                    className="text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-wide disabled:opacity-50"
                                >
                                    Annuler
                                </button>
                                <button 
                                    onClick={handleUnblock} 
                                    disabled={isUnblocking}
                                    className="text-[#6f63ff] hover:text-[#5b51d8] transition-colors uppercase tracking-wide disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isUnblocking && <div className="w-4 h-4 border-2 border-[#6f63ff] border-t-transparent rounded-full animate-spin"></div>}
                                    Débloquer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Safety Tips Overlay */}
            {showSafetyTips && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in scale-in-95 duration-300">
                    <div className="bg-white rounded-[32px] shadow-2xl border border-gray-100 p-10 max-w-lg w-full text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-[#6f63ff]"></div>
                        <button 
                            onClick={() => setShowSafetyTips(false)} 
                            className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                        >
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>

                        <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-[#6f63ff] border border-indigo-100 rotate-6 hover:rotate-0 transition-transform duration-300">
                            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        </div>

                        <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Safety First! </h3>
                        <p className="text-gray-500 mb-10 text-lg leading-relaxed">
                            We're dedicated to keeping you and your art safe. Follow these simple guidelines tailored for the Sketchify community.
                        </p>

                        <div className="space-y-6 text-left mb-10">
                            {[
                                { title: "Secure Payments", desc: "Never pay outside Sketchify via bank transfers or direct apps. Our secure system keeps your money safe until the art is delivered." },
                                { title: "Privacy Matters", desc: "Don't share phone numbers or personal handles. Keep the conversation here—for your protection and a clear project history." },
                                { title: "Trust Your Gut", desc: "If a request feels off, or someone pushes for external contact, tell us. Report suspect activity via the conversation menu." }
                            ].map((tip, i) => (
                                <div key={i} className="flex gap-5 group">
                                    <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-[#6f63ff] flex-shrink-0 group-hover:bg-[#6f63ff] group-hover:text-white transition-colors duration-200">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-800 text-lg leading-tight mb-1">{tip.title}</h4>
                                        <p className="text-gray-500 text-sm leading-snug">{tip.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => setShowSafetyTips(false)} 
                            className="w-full bg-[#6f63ff] text-white font-bold py-5 rounded-2xl hover:bg-[#5b51d8] transition-all shadow-xl shadow-[#6f63ff]/30 text-lg"
                        >
                            Got it! Back to Chat
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
