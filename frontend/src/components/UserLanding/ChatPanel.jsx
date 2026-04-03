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

const ChevronDownIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    </svg>
);

const DoubleCheckIcon = ({ isRead }) => (
    <svg className={`h-3.5 w-3.5 ${isRead ? 'text-blue-400' : 'text-gray-400 opacity-70'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7M5 13l4 4L19 7" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 13l4 4L23 7" style={{ opacity: isRead ? 1 : 0 }} />
    </svg>
);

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
        otherUser, otherUserTyping, openConversation, sendMessage, editMessage, deleteMessage, sendTypingPing, loadingConvs, loadingMsgs 
    } = useChat();

    const navigate = useNavigate();
    const [input, setInput] = useState('');
    const [editingMsgId, setEditingMsgId] = useState(null);
    const [replyingToMsg, setReplyingToMsg] = useState(null);
    const [openOptionsId, setOpenOptionsId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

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

    const handleSend = (e) => {
        if (e) e.preventDefault();
        if (!input.trim() && !selectedImage) return;
        if (editingMsgId) {
            editMessage(editingMsgId, input);
            setEditingMsgId(null);
        } else {
            sendMessage(input, replyingToMsg?.id, selectedImage);
            setReplyingToMsg(null);
            clearImage();
        }
        setInput('');
    };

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
                        <h3 className="font-bold text-gray-800">
                            {activeConvId && otherUser ? otherUser.name : "Messages"}
                        </h3>
                        {activeConvId && otherUser && (
                            <p className="text-xs text-gray-500">@{otherUser.username}</p>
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
            <div className="flex-1 overflow-hidden relative flex flex-col">
                {!activeConvId ? (
                    // Conversation List
                    <div className="flex-1 overflow-y-auto">
                        {loadingConvs ? (
                            <div className="p-8 text-center text-gray-400 text-sm">Loading conversations...</div>
                        ) : conversations.length === 0 ? (
                            <div className="p-8 text-center text-gray-400 text-sm">No messages yet. Start a conversation!</div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {conversations.map(conv => (
                                    <button 
                                        key={conv.id}
                                        onClick={() => openConversation(conv.id)}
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
                ) : (
                    // Active Chat
                    <>
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                            {loadingMsgs ? (
                                <div className="p-4 text-center text-gray-400 text-sm">Loading messages...</div>
                            ) : messages.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm">Say hi to start the conversation!</div>
                            ) : (
                                messages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.is_mine ? 'justify-end' : 'justify-start'} group relative`}>
                                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 relative flex flex-col ${
                                            msg.is_mine 
                                                ? 'bg-[#6f63ff] text-white rounded-br-sm' 
                                                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                                        }`}>
                                            {/* Reply Context */}
                                            {!msg.is_deleted && msg.reply_to && (
                                                <div className={`text-xs mb-1 p-2 rounded-lg border-l-4 opacity-90 ${msg.is_mine ? 'bg-[#5b51d8] border-white text-indigo-50' : 'bg-gray-200 border-[#6f63ff] text-gray-600'}`}>
                                                    <p className="font-semibold">{msg.reply_to.is_mine ? "You" : otherUser?.name}</p>
                                                    <p className="truncate">{msg.reply_to.content || (msg.reply_to.image_url ? '📷 Image' : <em>Deleted</em>)}</p>
                                                </div>
                                            )}

                                            {/* Image */}
                                            {!msg.is_deleted && msg.image_url && (
                                                <div className="mb-1 rounded-xl overflow-hidden">
                                                    <img src={msg.image_url} alt="sent" className="max-w-full max-h-48 object-cover rounded-xl" />
                                                    {msg._uploading && (
                                                        <div className="mt-1 text-xs opacity-60 text-center">Uploading...</div>
                                                    )}
                                                </div>
                                            )}

                                            <p className={`text-[14px] leading-relaxed break-words ${msg.is_deleted ? 'italic opacity-70' : ''}`}>
                                                {msg.is_deleted ? '🚫 You deleted this message' : (msg.content || '')}
                                            </p>

                                            <div className="flex items-center justify-end gap-1 mt-1 empty:hidden">
                                                {msg.is_edited && !msg.is_deleted && <span className="text-[10px] opacity-60 italic">edited</span>}
                                                {!msg.is_deleted && <span className="text-[10px] opacity-70">{msg.time_formatted || ''}</span>}
                                                {msg.is_mine && !msg.is_deleted && <DoubleCheckIcon isRead={msg.is_read} />}
                                            </div>

                                            {/* Action dropdown button */}
                                            {!msg.is_deleted && (
                                                <div className={`absolute top-1 ${msg.is_mine ? '-left-6' : '-right-6'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                                                    <div className="relative">
                                                        <button 
                                                            onClick={() => setOpenOptionsId(openOptionsId === msg.id ? null : msg.id)}
                                                            className="p-1 rounded-full hover:bg-gray-200 text-gray-500 bg-white border border-gray-100 shadow-sm"
                                                        >
                                                            <ChevronDownIcon />
                                                        </button>
                                                        {openOptionsId === msg.id && (
                                                            <div className={`absolute top-full mt-1 ${msg.is_mine ? 'right-0' : 'left-0'} bg-white shadow-lg rounded-xl border border-gray-100 w-32 py-1 z-50 text-[13px] font-medium text-gray-700`}>
                                                                <button onClick={() => { setReplyingToMsg(msg); setEditingMsgId(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Reply</button>
                                                                {msg.is_mine && (
                                                                    <>
                                                                        <button onClick={() => { setEditingMsgId(msg.id); setInput(msg.content); setReplyingToMsg(null); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50">Edit</button>
                                                                        <button onClick={() => { deleteMessage(msg.id); setOpenOptionsId(null); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500">Delete</button>
                                                                    </>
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
                            
                            {/* Typing Indicator */}
                            {otherUserTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-gray-100 text-gray-400 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        
                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0 flex flex-col gap-2">
                            {/* Reply/Edit Toolbar */}
                            {(replyingToMsg || editingMsgId) && (
                                <div className="flex items-center justify-between p-2 px-3 bg-indigo-50 border-l-4 border-[#6f63ff] rounded-r-lg">
                                    <div className="overflow-hidden">
                                        <p className="text-[#6f63ff] text-xs font-bold">{editingMsgId ? 'Edit Message' : `Replying to ${replyingToMsg.is_mine ? 'yourself' : otherUser?.name}`}</p>
                                        <p className="text-gray-600 text-xs truncate opacity-80">{editingMsgId ? '' : replyingToMsg?.content}</p>
                                    </div>
                                    <button 
                                        onClick={() => { setReplyingToMsg(null); setEditingMsgId(null); setInput(''); }}
                                        className="p-1 hover:bg-indigo-100 rounded-full text-gray-500"
                                    >
                                        <CloseIcon />
                                    </button>
                                </div>
                            )}

                            {/* Suggested Replies */}
                            {messages.length < 5 && (
                                <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
                                    {SUGGESTED_REPLIES.map((reply, i) => (
                                        <button 
                                            key={i}
                                            onClick={() => handleSuggestedReply(reply)}
                                            className="whitespace-nowrap px-3 py-1.5 bg-gray-50 hover:bg-indigo-50 hover:text-[#6f63ff] text-gray-600 text-[13px] rounded-full border border-gray-100 transition-colors"
                                        >
                                            {reply}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageSelect}
                                className="hidden"
                            />

                            {/* Image preview */}
                            {imagePreviewUrl && (
                                <div className="relative inline-block w-16 h-16">
                                    <img src={imagePreviewUrl} alt="preview" className="w-16 h-16 object-cover rounded-xl border border-gray-200" />
                                    <button onClick={clearImage} className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center bg-red-500 text-white rounded-full text-[10px] hover:bg-red-600 shadow">✕</button>
                                </div>
                            )}

                            <form onSubmit={handleSend} className="flex items-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-[#6f63ff] transition-colors flex-shrink-0"
                                    title="Attach image"
                                >
                                    <PaperclipIcon />
                                </button>
                                <div className="flex-1 bg-gray-50 rounded-xl border border-gray-100 focus-within:border-[#6f63ff] focus-within:ring-1 focus-within:ring-[#6f63ff] transition-all overflow-hidden relative">
                                    <textarea
                                        value={input}
                                        onChange={(e) => { setInput(e.target.value); sendTypingPing(); }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSend();
                                            }
                                        }}
                                        placeholder="Type a message..."
                                        className="w-full bg-transparent px-4 py-3 text-[14px] max-h-32 min-h-[44px] outline-none resize-none hide-scrollbar"
                                        rows={1}
                                    />
                                </div>
                                <button 
                                    type="submit"
                                    disabled={!input.trim() && !selectedImage}
                                    className="p-3 bg-[#6f63ff] text-white rounded-xl hover:bg-[#5b51d8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
