import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useNavigate, useParams } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';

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
        openConversation, sendMessage, editMessage, deleteMessage, deleteBulkMessages, deleteConversation, toggleReaction, sendTypingPing, fetchConversations, loadingConvs, loadingMsgs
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
    const [contextMenu, setContextMenu] = useState(null); // { x, y, convId }
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedMsgIds, setSelectedMsgIds] = useState([]);
    const [deleteModal, setDeleteModal] = useState(null); // { msgId, isBulk }
    const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);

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

    /* ── Image selection ──────────────────────────────────────────────── */
    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        setSelectedImage(file);
        setImagePreviewUrl(URL.createObjectURL(file));
        e.target.value = ''; // reset so same file can be picked again
    };

    const clearImage = () => {
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        setSelectedImage(null);
        setImagePreviewUrl(null);
    };

    const clearAudio = () => {
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioBlob(null);
        setAudioUrl(null);
        setRecordingTime(0);
    };

    /* ── Recording ─────────────────────────────────────────────────────── */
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

    /* ── Send ─────────────────────────────────────────────────────────── */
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

    const filteredConversations = conversations.filter(c => 
        c.other_user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.other_user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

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

    /* ── Render ───────────────────────────────────────────────────────── */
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

                {/* Search Bar */}
                <div className="px-4 py-2 border-b border-gray-50">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                            <SearchIcon />
                        </span>
                        <input
                            id="chat-search-input"
                            type="text"
                            placeholder="Search chats..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-100 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#6f63ff]/20 outline-none"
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
                                            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 border-2 border-white rounded-full text-[10px] text-white flex items-center justify-center">
                                                {conv.unread_count > 9 ? '9+' : conv.unread_count}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                            <span className="font-semibold text-gray-800 text-[15px] truncate pr-2">{conv.other_user?.name}</span>
                                            <span className="text-xs text-gray-400 whitespace-nowrap">{conv.last_message?.created_at || ''}</span>
                                        </div>
                                        <p className={`text-sm truncate ${conv.unread_count > 0 ? 'text-gray-800 font-semibold' : 'text-gray-500'}`}>
                                            {conv.last_message
                                                ? `${conv.last_message.is_mine ? 'You: ' : ''}${conv.last_message.content || '📷 Image'}`
                                                : 'New conversation'
                                            }
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ── RIGHT: Active Chat ── */}
            <div className={`flex-1 flex-col overflow-hidden bg-[#f0f2f5] ${!id ? 'hidden md:flex' : 'flex'}`}>
                {!id ? (
                    /* Empty state */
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
                            <div className="ml-auto flex items-center gap-2">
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
                                            <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                                <button 
                                                    onClick={() => { otherUser && navigate(`/user/artist/${otherUser.username}`); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-700 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                                    Infos du contact
                                                </button>
                                                <button 
                                                    onClick={() => { document.getElementById('chat-search-input')?.focus(); setIsHeaderMenuOpen(false); }}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-700 flex items-center gap-3"
                                                >
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                                    Rechercher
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
                                                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm font-medium text-red-600 flex items-center gap-3"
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
                            {loadingMsgs ? (
                                <div className="text-center text-gray-400 py-12">Loading messages...</div>
                            ) : messages.length === 0 ? (
                                <div className="text-center text-gray-400 py-12">Say hi to start the conversation! 👋</div>
                            ) : (
                                messages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.is_mine ? 'justify-end' : 'justify-start'} group mb-2`}>
                                        {selectionMode && !msg.is_deleted && (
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
                                                <div className={`text-xs mb-2 p-2 rounded-lg border-l-2 ${msg.is_mine ? 'bg-[#5b51d8] border-white/60 text-indigo-100' : 'bg-gray-50 border-[#6f63ff] text-gray-500'}`}>
                                                    <p className="font-semibold truncate">{msg.reply_to.is_mine ? 'You' : otherUser?.name}</p>
                                                    {msg.reply_to.image_url && !msg.reply_to.content && <p className="truncate">📷 Image</p>}
                                                    {msg.reply_to.content && <p className="truncate">{msg.reply_to.content}</p>}
                                                </div>
                                            )}

                                            {/* Image */}
                                            {!msg.is_deleted && msg.image_url && (
                                                <div className="mb-1.5 rounded-xl overflow-hidden relative">
                                                    <img
                                                        src={msg.image_url}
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
                                                    <audio src={msg.audio_url} controls className={`h-8 scale-90 origin-left ${msg.is_mine ? 'brightness-125' : ''}`} />
                                                </div>
                                            )}

                                            {/* Text content */}
                                            {(msg.is_deleted || msg.content) && (
                                                <p className={`text-[14.5px] leading-relaxed break-words ${msg.is_deleted ? 'italic opacity-60 text-sm' : ''}`}>
                                                    {msg.is_deleted ? '🚫 You deleted this message' : msg.content}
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
                                            {!msg.is_deleted && !selectionMode && (
                                                <div className={`absolute -top-4 ${msg.is_mine ? 'right-0' : 'left-0'} flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20`}>
                                                    {/* Emoji Picker (mini) */}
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

                                            {!msg.is_deleted && !selectionMode && (
                                                <div className="absolute top-1 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center gap-1">
                                                    <button 
                                                        onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); }}
                                                        className={`p-1 rounded-full hover:bg-black/10 transition-colors ${msg.is_mine ? 'text-white/80' : 'text-gray-400'}`}
                                                        title="Reply"
                                                    >
                                                        <ReplyIcon />
                                                    </button>
                                                    <button
                                                        onClick={() => setOpenOptionsId(openOptionsId === msg.id ? null : msg.id)}
                                                        className={`p-0.5 rounded-full hover:bg-black/10 transition-colors ${msg.is_mine ? 'text-white/80' : 'text-gray-400'}`}
                                                    >
                                                        <ChevronDownIcon />
                                                    </button>
                                                    {openOptionsId === msg.id && (
                                                        <div className={`absolute top-full mt-1 right-0 bg-white shadow-xl rounded-xl border border-gray-100 w-32 py-1 z-50 text-[14px] font-medium text-gray-700`}>
                                                            <button onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Reply</button>
                                                            {msg.is_mine && !msg.image_url && !msg.audio_url && (
                                                                <button onClick={() => { setEditingMsgId(msg.id); setInput(msg.content); setReplyingToMsg(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Edit</button>
                                                            )}
                                                            <button onClick={() => { setDeleteModal({ msgId: msg.id }); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500">Delete</button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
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
                                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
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

                            {/* Suggested Replies */}
                            {messages.length < 10 && !isRecording && !input && !replyingToMsg && !editingMsgId && (
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {SUGGESTED_REPLIES.map((reply, i) => (
                                        <button 
                                            key={i} 
                                            onClick={() => sendMessage(reply)} 
                                            className="whitespace-nowrap px-4 py-2 bg-gray-50 hover:bg-indigo-50 hover:text-[#6f63ff] text-gray-600 text-sm rounded-full border border-gray-100 transition-all font-medium flex-shrink-0"
                                        >
                                            {reply}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Input form */}
                            <form onSubmit={handleSend} className="flex items-end gap-3">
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
                                            if (e.key === 'Enter' && !e.shiftKey) {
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
                    </>
                )}
            </div>
        </div>
    );
}
