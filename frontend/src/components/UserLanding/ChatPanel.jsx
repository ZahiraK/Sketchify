import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChat } from '../../contexts/ChatContext';
import { getImageUrl } from '../../utils/imageUrl';

const CloseIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const BackIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
    </svg>
);

const SendIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

const ExpandIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
);

const PaperclipIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
);

const MicIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
);
const StopIcon = () => (
    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <rect width="14" height="14" x="5" y="5" rx="2" />
    </svg>
);
const SearchIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);
const TrashIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);
const ChevronDownIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    </svg>
);
const EllipsisVerticalIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
    </svg>
);
const ReplyIcon = () => (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
    </svg>
);

const DoubleCheckIcon = ({ isRead }) => (
    <svg className={`h-3.5 w-3.5 ${isRead ? 'text-blue-400' : 'text-gray-400 opacity-70'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7M5 13l4 4L19 7" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 13l4 4L23 7" style={{ opacity: isRead ? 1 : 0 }} />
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

export default function ChatPanel() {
    const { 
        isOpen, closeChat, conversations, activeConvId, messages, 
        otherUser, otherUserTyping, openConversation, sendMessage, editMessage, deleteMessage, deleteBulkMessages, deleteConversation, toggleReaction, sendTypingPing, loadingConvs, loadingMsgs,
        activeBlockStatus, toggleBlock, unblockUser
    } = useChat();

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
    const [contextMenu, setContextMenu] = useState(null);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedMsgIds, setSelectedMsgIds] = useState([]);
    const [deleteModal, setDeleteModal] = useState(null);
    const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [showUnblockModal, setShowUnblockModal] = useState(false);
    const [isUnblocking, setIsUnblocking] = useState(false);
    const [shouldReport, setShouldReport] = useState(false);

    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const timerRef = useRef(null);

    // Auto-scroll to bottom of messages
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    if (!isOpen) return null;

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
        } catch (e) { alert("Mic error"); }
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
        } else {
            sendMessage(input, replyingToMsg?.id, selectedImage, audioBlob);
            setReplyingToMsg(null);
            clearImage();
            clearAudio();
        }
        setInput('');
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

    const handleUnblock = async () => {
        if (!otherUser?.id) return;
        setIsUnblocking(true);
        try {
            await unblockUser(otherUser.id);
            setShowUnblockModal(false);
        } catch (e) {
        } finally {
            setIsUnblocking(false);
        }
    };

    const filteredConversations = conversations.filter(c => 
        c.other_user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.other_user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleExpand = () => {
        closeChat();
        if (activeConvId) {
            navigate(`/chat/${activeConvId}`);
        } else {
            navigate('/chat');
        }
    };

    const handleSuggestedReply = (text) => {
        sendMessage(text);
    };

    return (
        <div className="fixed top-[70px] right-4 w-[400px] h-[550px] bg-white rounded-xl shadow-2xl border border-gray-100 flex flex-col z-50 overflow-hidden hidden lg:flex">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50 flex-shrink-0">
                <div className="flex items-center gap-3">
                    {activeConvId && (
                        <button 
                            onClick={() => openConversation(null)}
                            className="p-1 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
                        >
                            <BackIcon />
                        </button>
                    )}
                    <div>
                        <h3 className="font-bold text-gray-800 shrink-0">
                            {activeConvId && otherUser ? otherUser.name : "Messages"}
                        </h3>
                        {activeConvId && otherUser && (
                            <p className="text-xs text-gray-500 truncate max-w-[150px]">@{otherUser.username}</p>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button 
                        onClick={handleExpand}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Expand"
                    >
                        <ExpandIcon />
                    </button>
                    
                    {/* Ellipsis Menu */}
                    {activeConvId && (
                        <div className="relative">
                            <button 
                                onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
                                className={`p-1.5 rounded-lg transition-colors ${isHeaderMenuOpen ? 'bg-gray-200 text-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'}`}
                            >
                                <EllipsisVerticalIcon />
                            </button>

                            {isHeaderMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsHeaderMenuOpen(false)}></div>
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                        <button 
                                            onClick={() => { otherUser && navigate(`/user/artist/${otherUser.username}`); closeChat(); setIsHeaderMenuOpen(false); }}
                                            className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[13px] font-bold text-gray-700 flex items-center gap-2.5"
                                        >
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                            Infos artiste
                                        </button>
                                        <button 
                                            onClick={() => { setSelectionMode(!selectionMode); setIsHeaderMenuOpen(false); }}
                                            className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[13px] font-bold text-gray-700 flex items-center gap-2.5"
                                        >
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                            Sélectionner
                                        </button>
                                        <button 
                                            onClick={() => { setIsHeaderMenuOpen(false); if(activeBlockStatus.i_blocked_them) setShowUnblockModal(true); else setShowBlockModal(true); }}
                                            className={`w-full text-left px-4 py-2 hover:bg-gray-50 text-[13px] font-bold flex items-center gap-2.5 ${activeBlockStatus.i_blocked_them ? 'text-green-600' : 'text-red-600'}`}
                                        >
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                                            {activeBlockStatus.i_blocked_them ? 'Débloquer' : 'Bloquer'}
                                        </button>
                                        <div className="h-px bg-gray-50 my-1 mx-2"></div>
                                        <button 
                                            onClick={clearChat}
                                            className="w-full text-left px-4 py-2 hover:bg-red-50 text-[13px] font-bold text-red-500 flex items-center gap-2.5"
                                        >
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            Vider le chat
                                        </button>
                                        <button 
                                            onClick={() => { deleteConversation(activeConvId); setIsHeaderMenuOpen(false); }}
                                            className="w-full text-left px-4 py-2 hover:bg-red-50 text-[13px] font-bold text-red-600 flex items-center gap-2.5"
                                        >
                                            <TrashIcon />
                                            Supprimer discussion
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    <button 
                        onClick={closeChat}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Close"
                    >
                        <CloseIcon />
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative flex flex-col" onClick={() => setContextMenu(null)}>
                {!activeConvId ? (
                    // Conversation List
                    <div className="flex-1 overflow-hidden flex flex-col">
                        <div className="px-3 py-2 border-b border-gray-50 flex items-center gap-2">
                             <div className="flex-1 relative">
                                <span className="absolute inset-y-0 left-2.5 flex items-center text-gray-400">
                                    <SearchIcon />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-gray-100 border-none rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none"
                                />
                             </div>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {loadingConvs ? (
                                <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm">No messages.</div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {filteredConversations.map(conv => (
                                        <button 
                                            key={conv.id}
                                            onClick={() => openConversation(conv.id)}
                                            onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.pageX, y: e.pageY, convId: conv.id }); }}
                                            className="w-full p-4 flex items-start gap-4 hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <div className="relative">
                                                <div className="h-12 w-12 rounded-full overflow-hidden bg-[#6f63ff] flex items-center justify-center text-white text-lg font-bold border border-gray-100">
                                                    {conv.other_user?.avatar ? (
                                                        <img src={getImageUrl(conv.other_user.avatar)} alt={conv.other_user.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        conv.other_user?.username?.charAt(0).toUpperCase()
                                                    )}
                                                </div>
                                                {conv.unread_count > 0 && (
                                                    <span className="absolute top-0 right-0 h-3.5 w-3.5 bg-red-500 border-2 border-white rounded-full"></span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <span className="font-semibold text-gray-800 truncate pr-2">{conv.other_user?.name}</span>
                                                    <span className="text-xs text-gray-400 whitespace-nowrap">
                                                        {conv.last_message?.created_at || ''}
                                                    </span>
                                                </div>
                                                <p className={`text-sm truncate ${conv.unread_count > 0 ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>
                                                    {conv.last_message ? (
                                                        `${conv.last_message.is_mine ? 'You: ' : ''}${conv.last_message.content}`
                                                    ) : 'New conversation'}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // Active Chat
                    <>
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 relative">
                            {loadingMsgs ? (
                                <div className="p-4 text-center text-gray-400 text-sm">Loading...</div>
                            ) : messages.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm">Say hi! 👋</div>
                            ) : (
                                messages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.is_mine ? 'justify-end' : 'justify-start'} group relative mb-2`}>
                                        {selectionMode && !msg.is_deleted && (
                                            <div className="flex items-center px-1">
                                                <input type="checkbox" checked={selectedMsgIds.includes(msg.id)} onChange={() => setSelectedMsgIds(prev => prev.includes(msg.id) ? prev.filter(mid => mid !== msg.id) : [...prev, msg.id])} className="w-3 h-3 rounded" />
                                            </div>
                                        )}
                                        <div className={`max-w-[85%] rounded-2xl px-3 py-2 relative flex flex-col shadow-sm ${
                                            msg.is_mine 
                                                ? 'bg-[#6f63ff] text-white rounded-br-sm' 
                                                : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'
                                        }`}>
                                            {/* Reply Context */}
                                            {!msg.is_deleted && msg.reply_to && (
                                                <div className={`text-xs mb-1 p-2 rounded-lg border-l-4 opacity-90 ${msg.is_mine ? 'bg-[#5b51d8] border-white text-indigo-50' : 'bg-gray-100 border-[#6f63ff] text-gray-600'}`}>
                                                    <p className="font-semibold">{msg.reply_to.is_mine ? "You" : otherUser?.name}</p>
                                                    <p className="truncate">{msg.reply_to.content || (msg.reply_to.image_url ? '📷 Image' : <em>Deleted</em>)}</p>
                                                </div>
                                            )}

                                            {/* Image */}
                                            {!msg.is_deleted && msg.image_url && (
                                                <div className="mb-1 rounded-xl overflow-hidden shadow-sm">
                                                    <img src={msg.image_url} alt="sent" className="max-w-full max-h-40 object-cover" />
                                                    {msg._uploading && <div className="mt-1 text-[10px] opacity-40 text-center italic">Uploading...</div>}
                                                </div>
                                            )}

                                            {/* Audio */}
                                            {!msg.is_deleted && msg.audio_url && (
                                                <div className="mb-1">
                                                    <audio src={msg.audio_url} controls className={`h-6 scale-75 origin-left ${msg.is_mine ? 'brightness-125' : ''}`} />
                                                </div>
                                            )}

                                            <p className={`text-[13px] leading-snug break-words ${msg.is_deleted ? 'italic opacity-60' : ''}`}>
                                                {msg.is_deleted ? 'Message deleted' : (msg.content || '')}
                                            </p>

                                            <div className="flex items-center justify-end gap-1 mt-1 opacity-70 scale-90 origin-right">
                                                {msg.is_edited && !msg.is_deleted && <span className="text-[10px] italic">edited</span>}
                                                {!msg.is_deleted && <span className="text-[10px]">{msg.time_formatted || ''}</span>}
                                                {msg.is_mine && !msg.is_deleted && <DoubleCheckIcon isRead={msg.is_read} />}
                                            </div>

                                            {/* Reactions Display */}
                                            {msg.reactions && msg.reactions.length > 0 && (
                                                <div className={`absolute -bottom-3 ${msg.is_mine ? 'right-1' : 'left-1'} flex flex-wrap gap-1 z-10`}>
                                                    {msg.reactions.map(r => (
                                                        <button 
                                                            key={r.emoji}
                                                            onClick={(e) => { e.stopPropagation(); toggleReaction(msg.id, r.emoji); }}
                                                            className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full text-[9px] shadow-sm border transition-all ${
                                                                r.me ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-gray-100 text-gray-600'
                                                            }`}
                                                        >
                                                            <span>{r.emoji}</span>
                                                            {r.count > 1 && <span className="font-bold">{r.count}</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Options Dropdown */}
                                            {!msg.is_deleted && !selectionMode && (
                                                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center gap-0.5">
                                                    <button 
                                                        onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); }}
                                                        className={`p-1 rounded-full hover:bg-black/10 transition-colors ${msg.is_mine ? 'text-white/80' : 'text-gray-400'}`}
                                                        title="Reply"
                                                    >
                                                        <ReplyIcon />
                                                    </button>
                                                    <button 
                                                        onClick={() => setOpenOptionsId(openOptionsId === msg.id ? null : msg.id)}
                                                        className={`p-0.5 rounded-full hover:bg-black/10 ${msg.is_mine ? 'text-white/80' : 'text-gray-400'}`}
                                                    >
                                                        <ChevronDownIcon />
                                                    </button>
                                                    {openOptionsId === msg.id && (
                                                        <div className="absolute top-full mt-1 right-0 bg-white shadow-xl rounded-lg border border-gray-100 w-32 py-1 z-50 text-[12px] font-medium text-gray-700">
                                                            <button onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-1.5 hover:bg-gray-50">Reply</button>
                                                            {msg.is_mine && !msg.image_url && !msg.audio_url && (
                                                                <button onClick={() => { setEditingMsgId(msg.id); setInput(msg.content); setReplyingToMsg(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-1.5 hover:bg-gray-50">Edit</button>
                                                            )}
                                                            <button onClick={() => { setDeleteModal({ msgId: msg.id, isBulk: false }); setOpenOptionsId(null); }} className="w-full text-left px-4 py-1.5 hover:bg-gray-50 text-red-500">Delete</button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Hover Reaction Picker */}
                                            {!msg.is_deleted && !selectionMode && (
                                                <div className="absolute -top-6 left-0 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                                    <div className="bg-white border border-gray-100 shadow-xl rounded-full px-1.5 py-0.5 flex items-center gap-1 scale-75 origin-bottom-left">
                                                        {REACTION_EMOJIS.map(emoji => (
                                                            <button key={emoji} onClick={() => toggleReaction(msg.id, emoji)} className="hover:scale-125 transition-transform p-0.5 text-[14px]">{emoji}</button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />

                            {/* Deletion Overlay */}
                            {selectionMode && selectedMsgIds.length > 0 && (
                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white shadow-2xl border border-gray-100 rounded-lg px-4 py-2 flex items-center gap-4 z-30 text-xs font-bold animate-in slide-in-from-bottom-2">
                                    <span>{selectedMsgIds.length} selected</span>
                                    <button onClick={() => setDeleteModal({ isBulk: true })} className="text-red-500 hover:scale-105">Delete</button>
                                    <div className="h-3 w-px bg-gray-200"></div>
                                    <button onClick={() => { setSelectionMode(false); setSelectedMsgIds([]); }} className="text-gray-400 hover:text-gray-600">Cancel</button>
                                </div>
                            )}

                             {/* Context Menu */}
                             {contextMenu && (
                                <div className="fixed z-[100] bg-white shadow-2xl rounded-xl border border-gray-100 py-1.5 w-44 text-xs font-bold text-gray-700 animate-in fade-in zoom-in-95" style={{ top: contextMenu.y, left: contextMenu.x }} onClick={e => e.stopPropagation()}>
                                    <button onClick={() => { deleteConversation(contextMenu.convId); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-500 flex items-center gap-2">
                                        <TrashIcon /> Delete Chat
                                    </button>
                                    <button onClick={() => { setSelectionMode(true); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 border-t border-gray-50">
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                        Select Messages
                                    </button>
                                </div>
                            )}

                            {/* Delete Modal */}
                            {deleteModal && (
                                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[300px] p-6 text-center animate-in zoom-in-95">
                                        <h4 className="text-lg font-bold text-gray-800 mb-2">Delete Message?</h4>
                                        <p className="text-xs text-gray-500 mb-6 font-medium">This action cannot be undone.</p>
                                        <div className="space-y-2">
                                            <button onClick={() => confirmDelete('me')} className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-bold transition-colors">Delete for me</button>
                                            <button onClick={() => confirmDelete('everyone')} className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold transition-colors shadow-lg shadow-red-500/20">Delete for everyone</button>
                                            <button onClick={() => setDeleteModal(null)} className="w-full py-2 text-gray-400 text-xs font-bold hover:text-gray-600">Cancel</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Typing Indicator */}
                            {otherUserTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-3 py-2 flex gap-1 items-center">
                                        <div className="flex gap-0.5">
                                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Input Area or Blocked Footer */}
                        {!activeBlockStatus.i_blocked_them ? (
                            <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0 flex flex-col gap-2">
                                {/* Reply/Edit Toolbar */}
                                {(replyingToMsg || editingMsgId) && !isRecording && (
                                    <div className="flex items-center justify-between p-2 px-3 bg-indigo-50 border-l-4 border-[#6f63ff] rounded-r-lg">
                                        <div className="overflow-hidden min-w-0">
                                            <p className="text-[#6f63ff] text-[10px] font-bold uppercase tracking-wider">{editingMsgId ? 'Edit Mode' : `Reply to ${replyingToMsg.is_mine ? 'yourself' : otherUser?.name}`}</p>
                                            <p className="text-gray-600 text-[12px] truncate opacity-80 font-medium">{editingMsgId ? input : (replyingToMsg?.content || '📷 Image')}</p>
                                        </div>
                                        <button onClick={() => { setReplyingToMsg(null); setEditingMsgId(null); setInput(''); }} className="p-1 hover:bg-indigo-100 rounded-full text-gray-500 flex-shrink-0 ml-2"><CloseIcon /></button>
                                    </div>
                                )}

                                {/* Suggested Replies */}
                                {messages.length < 10 && !isRecording && !input && !replyingToMsg && !editingMsgId && (
                                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                        {SUGGESTED_REPLIES.map((reply, i) => (
                                            <button 
                                                key={i} 
                                                onClick={() => sendMessage(reply)} 
                                                className="whitespace-nowrap px-3 py-1.5 bg-gray-50 hover:bg-indigo-50 hover:text-[#6f63ff] text-gray-600 text-[11px] rounded-full border border-gray-100 transition-all font-bold flex-shrink-0"
                                            >
                                                {reply}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />

                                {/* Image preview */}
                                {imagePreviewUrl && !isRecording && (
                                    <div className="relative inline-block w-14 h-14">
                                        <img src={imagePreviewUrl} alt="preview" className="w-14 h-14 object-cover rounded-xl border border-gray-100 shadow-sm" />
                                        <button onClick={clearImage} className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center bg-red-500 text-white rounded-full text-[10px] hover:bg-red-600 shadow-lg transition-transform hover:scale-110">✕</button>
                                    </div>
                                )}

                                {/* Audio preview */}
                                {audioUrl && !isRecording && (
                                    <div className="flex items-center gap-2 bg-indigo-50 p-2 rounded-xl border border-indigo-100 animate-in slide-in-from-left-2">
                                        <div className="w-8 h-8 bg-[#6f63ff] rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0 animate-pulse">
                                            <MicIcon />
                                        </div>
                                        <audio src={audioUrl} controls className="h-7 max-w-[140px] scale-90 origin-left" />
                                        <button onClick={clearAudio} className="text-red-500 p-1.5 hover:bg-red-100 rounded-lg ml-auto transition-colors"><TrashIcon /></button>
                                    </div>
                                )}

                                <form onSubmit={handleSend} className="flex items-end gap-2.5">
                                    {!isRecording ? (
                                        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2.5 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-[#6f63ff] transition-all flex-shrink-0" title="Attach image"><PaperclipIcon /></button>
                                    ) : (
                                        <div className="p-2.5 text-red-500 animate-pulse font-mono font-bold text-[11px] flex items-center gap-1.5"><span className="w-2 h-2 bg-red-500 rounded-full"></span>{formatTime(recordingTime)}</div>
                                    )}

                                    <div className="flex-1 bg-gray-50 rounded-2xl border border-gray-100 focus-within:border-[#6f63ff] focus-within:ring-2 focus-within:ring-[#6f63ff]/10 transition-all overflow-hidden relative">
                                        <textarea
                                            value={input}
                                            onChange={(e) => { setInput(e.target.value); if (e.target.value) sendTypingPing(); }}
                                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                            disabled={isRecording}
                                            placeholder={isRecording ? "Recording audio..." : "Type your message..."}
                                            className="w-full bg-transparent px-4 py-3.5 text-[14px] max-h-28 min-h-[44px] outline-none resize-none hide-scrollbar leading-tight"
                                            rows={1}
                                        />
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        {!input.trim() && !selectedImage && !audioBlob && (
                                            <button type="button" onClick={isRecording ? stopRecording : startRecording} className={`p-3.5 rounded-2xl transition-all shadow-sm ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-white border border-gray-100 text-gray-400 hover:bg-gray-50'}`}>{isRecording ? <StopIcon /> : <MicIcon />}</button>
                                        )}
                                        {(input.trim() || selectedImage || audioBlob) && !isRecording && (
                                            <button type="submit" className="p-3.5 bg-[#6f63ff] text-white rounded-2xl hover:bg-[#5b51d8] transition-all shadow-lg shadow-[#6f63ff]/20 active:scale-95"><SendIcon /></button>
                                        )}
                                    </div>
                                </form>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 py-4 bg-white border-t border-gray-100 px-4">
                                <div className="text-[11px] text-gray-500 font-medium text-center">
                                    {activeBlockStatus.they_blocked_me 
                                        ? "Vous vous êtes bloqués mutuellement."
                                        : "Vous avez bloqué cette personne."}
                                </div>
                                <button 
                                    onClick={() => setShowUnblockModal(true)}
                                    className="px-4 py-1.5 bg-indigo-50 text-[#6f63ff] text-xs font-bold rounded-full hover:bg-indigo-100 transition-colors"
                                >
                                    Débloquer
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {showBlockModal && (
                <div className="fixed inset-0 bg-black/50 z-[1000] flex justify-center items-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-[300px] text-center shadow-xl">
                        <h4 className="font-bold text-gray-800 mb-2">Bloquer {otherUser?.name}?</h4>
                        <p className="text-xs text-gray-500 mb-4">Ils ne pourront plus vous contacter.</p>
                        <div className="flex flex-col gap-2">
                            <button onClick={() => { toggleBlock(otherUser.id, false); setShowBlockModal(false); }} className="px-4 py-2 bg-[#6f63ff] text-white rounded-lg text-sm font-bold">Bloquer</button>
                            <button onClick={() => { toggleBlock(otherUser.id, true); setShowBlockModal(false); }} className="px-4 py-2 bg-red-50 text-red-500 rounded-lg text-sm font-bold">Bloquer & Signaler</button>
                            <button onClick={() => setShowBlockModal(false)} className="px-4 py-2 text-gray-500 text-sm font-bold hover:bg-gray-50 rounded-lg">Annuler</button>
                        </div>
                    </div>
                </div>
            )}

            {showUnblockModal && (
                <div className="fixed inset-0 bg-black/50 z-[1000] flex justify-center items-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-[300px] text-center shadow-xl">
                        <h4 className="font-bold text-gray-800 mb-2">Débloquer {otherUser?.name}?</h4>
                        <p className="text-xs text-gray-500 mb-4">Ils pourront à nouveau vous contacter.</p>
                        <div className="flex flex-col gap-2">
                            <button onClick={handleUnblock} disabled={isUnblocking} className="px-4 py-2 bg-[#6f63ff] text-white rounded-lg text-sm font-bold disabled:opacity-50">{isUnblocking ? '...' : 'Débloquer'}</button>
                            <button onClick={() => setShowUnblockModal(false)} disabled={isUnblocking} className="px-4 py-2 text-gray-500 text-sm font-bold hover:bg-gray-50 rounded-lg disabled:opacity-50">Annuler</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
