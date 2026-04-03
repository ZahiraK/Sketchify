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
        openConversation, sendMessage, editMessage, deleteMessage, sendTypingPing, fetchConversations, loadingConvs, loadingMsgs
    } = useChat();

    const { id } = useParams();
    const navigate = useNavigate();
    const [input, setInput] = useState('');
    const [editingMsgId, setEditingMsgId] = useState(null);
    const [replyingToMsg, setReplyingToMsg] = useState(null);
    const [openOptionsId, setOpenOptionsId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null); // File object
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null); // Local object URL for preview
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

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

    /* ── Send ─────────────────────────────────────────────────────────── */
    const handleSend = (e) => {
        if (e) e.preventDefault();
        if (!input.trim() && !selectedImage) return;

        if (editingMsgId) {
            editMessage(editingMsgId, input);
            setEditingMsgId(null);
            setInput('');
            return;
        }

        sendMessage(input, replyingToMsg?.id, selectedImage);
        setInput('');
        setReplyingToMsg(null);
        clearImage();
    };

    const handleSuggestedReply = (text) => sendMessage(text, null, null);

    const handleBack = () => id ? navigate('/chat') : navigate('/user');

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

                <div className="flex-1 overflow-y-auto">
                    {loadingConvs ? (
                        <div className="p-8 text-center text-gray-400">Loading conversations...</div>
                    ) : conversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <p className="mb-4">No messages yet.</p>
                            <button onClick={() => navigate('/user')} className="px-6 py-2 bg-[#6f63ff] text-white rounded-full hover:bg-[#5b51d8] transition-colors">Browse Artists</button>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => navigate(`/chat/${conv.id}`)}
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
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-4 space-y-2">
                            {loadingMsgs ? (
                                <div className="text-center text-gray-400 py-12">Loading messages...</div>
                            ) : messages.length === 0 ? (
                                <div className="text-center text-gray-400 py-12">Say hi to start the conversation! 👋</div>
                            ) : (
                                messages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.is_mine ? 'justify-end' : 'justify-start'} group`}>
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

                                            {/* Action button */}
                                            {!msg.is_deleted && (
                                                <div className={`absolute -top-0 ${msg.is_mine ? '-left-7' : '-right-7'} opacity-0 group-hover:opacity-100 transition-opacity z-20`}>
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => setOpenOptionsId(openOptionsId === msg.id ? null : msg.id)}
                                                            className="p-1 rounded-full bg-white border border-gray-200 shadow text-gray-500 hover:bg-gray-50"
                                                        >
                                                            <ChevronDownIcon />
                                                        </button>
                                                        {openOptionsId === msg.id && (
                                                            <div className={`absolute top-full mt-1 ${msg.is_mine ? 'right-0' : 'left-0'} bg-white shadow-xl rounded-xl border border-gray-100 w-32 py-1 z-50 text-[14px] font-medium text-gray-700`}>
                                                                <button onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Reply</button>
                                                                {msg.is_mine && !msg.image_url && (
                                                                    <button onClick={() => { setEditingMsgId(msg.id); setInput(msg.content); setReplyingToMsg(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Edit</button>
                                                                )}
                                                                {msg.is_mine && (
                                                                    <button onClick={() => { deleteMessage(msg.id); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500">Delete</button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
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

                        {/* Input Area */}
                        <div className="bg-white border-t border-gray-100 px-4 pb-4 pt-3 flex flex-col gap-2 flex-shrink-0">

                            {/* Suggested replies */}
                            {messages.length < 5 && (
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {SUGGESTED_REPLIES.map((reply, i) => (
                                        <button key={i} onClick={() => handleSuggestedReply(reply)}
                                            className="whitespace-nowrap px-4 py-1.5 bg-gray-50 hover:bg-indigo-50 hover:text-[#6f63ff] text-gray-600 text-[13px] rounded-full border border-gray-200 transition-colors flex-shrink-0">
                                            {reply}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Reply / Edit banner */}
                            {(replyingToMsg || editingMsgId) && (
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
                            {imagePreviewUrl && (
                                <div className="relative inline-block w-20 h-20">
                                    <img src={imagePreviewUrl} alt="preview" className="w-20 h-20 object-cover rounded-xl border border-gray-200" />
                                    <button onClick={clearImage} className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center bg-red-500 text-white rounded-full text-xs hover:bg-red-600 shadow">✕</button>
                                </div>
                            )}

                            {/* Input form */}
                            <form onSubmit={handleSend} className="flex items-end gap-2">
                                {/* Hidden file input */}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageSelect}
                                    className="hidden"
                                />
                                {/* Paperclip button */}
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-[#6f63ff] transition-colors flex-shrink-0"
                                    title="Attach image"
                                >
                                    <PaperclipIcon />
                                </button>

                                {/* Text area */}
                                <div className="flex-1 bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-[#6f63ff] focus-within:ring-1 focus-within:ring-[#6f63ff]/20 transition-all overflow-hidden">
                                    <textarea
                                        value={input}
                                        onChange={(e) => { setInput(e.target.value); sendTypingPing(); }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
                                        }}
                                        placeholder={editingMsgId ? 'Edit message...' : 'Message...'}
                                        className="w-full bg-transparent px-4 py-3 text-[15px] max-h-32 min-h-[44px] outline-none resize-none"
                                        rows={1}
                                    />
                                </div>

                                {/* Send button */}
                                <button
                                    type="submit"
                                    disabled={!input.trim() && !selectedImage}
                                    className="p-3 bg-[#6f63ff] text-white rounded-full hover:bg-[#5b51d8] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm flex-shrink-0"
                                >
                                    <SendIcon />
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
