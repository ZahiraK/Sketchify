import React from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useNavigate } from 'react-router-dom';

const ChatBubbleIcon = () => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

export default function ChatIcon() {
    const { unreadTotal, openChat, isOpen, closeChat } = useChat();
    const navigate = useNavigate();

    const handleClick = () => {
        // On desktop, open the chat panel
        // On mobile we might navigate to /chat
        if (window.innerWidth < 1024) {
            navigate('/chat');
        } else {
            if (isOpen) {
                closeChat();
            } else {
                openChat();
            }
        }
    };

    return (
        <button
            onClick={handleClick}
            className={`p-2 transition-colors relative ${isOpen && window.innerWidth >= 1024 ? 'text-[#6f63ff] bg-indigo-50 rounded-full' : 'text-gray-400 hover:text-[#6f63ff]'}`}
            title="Messages"
        >
            <ChatBubbleIcon />
            {unreadTotal > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full bg-red-500 text-white text-[10px] font-bold border-2 border-white shadow-sm">
                    {unreadTotal > 99 ? '99+' : unreadTotal}
                </span>
            )}
        </button>
    );
}
