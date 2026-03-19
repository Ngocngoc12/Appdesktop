import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    Send,
    MoreVertical,
    Phone,
    Video,
    Paperclip,
    Smile,
    Image,
    CheckCheck,
    Plus,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Messages.css';

// Check if running in Electron
const isElectron = () => window.electronAPI !== undefined;

const Messages = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [message, setMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showNewChat, setShowNewChat] = useState(false);
    const messagesEndRef = useRef(null);

    // Load conversations from database or localStorage
    useEffect(() => {
        loadConversations();
    }, [user]);

    // Scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [selectedChat?.messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadConversations = async () => {
        try {
            if (isElectron()) {
                // Load from Electron database
                const data = await window.electronAPI.getConversations();
                if (data && data.length > 0) {
                    setConversations(data);
                    return;
                }
            }
        } catch (error) {
            console.error('Error loading from Electron:', error);
        }

        // Fallback to localStorage
        const saved = localStorage.getItem('sforum_conversations');
        if (saved) {
            setConversations(JSON.parse(saved));
        } else {
            // Initialize with demo data
            const demoConversations = [
                {
                    id: 1,
                    name: 'Nhóm học CTDL',
                    avatar: '👥',
                    isGroup: true,
                    online: true,
                    members: ['Trần Văn B', 'Lê Thị C', 'Phạm Văn D'],
                    messages: [
                        { id: 1, sender: 'Trần Văn B', content: 'Chào cả nhóm!', time: new Date(Date.now() - 3600000).toISOString(), isMe: false },
                        { id: 2, sender: 'me', content: 'Chào bạn!', time: new Date(Date.now() - 3000000).toISOString(), isMe: true },
                        { id: 3, sender: 'Trần Văn B', content: 'Mai họp nhóm lúc 14h nhé', time: new Date(Date.now() - 1800000).toISOString(), isMe: false }
                    ]
                },
                {
                    id: 2,
                    name: 'Lê Thị C',
                    avatar: 'LC',
                    isGroup: false,
                    online: true,
                    messages: [
                        { id: 1, sender: 'Lê Thị C', content: 'Bạn ơi, cho mình xin tài liệu môn CTDL được không?', time: new Date(Date.now() - 7200000).toISOString(), isMe: false },
                        { id: 2, sender: 'me', content: 'Được bạn, mình gửi nhé', time: new Date(Date.now() - 7000000).toISOString(), isMe: true },
                        { id: 3, sender: 'Lê Thị C', content: 'Cảm ơn bạn đã chia sẻ tài liệu!', time: new Date(Date.now() - 6800000).toISOString(), isMe: false }
                    ]
                },
                {
                    id: 3,
                    name: 'Phạm Văn D',
                    avatar: 'PD',
                    isGroup: false,
                    online: false,
                    messages: [
                        { id: 1, sender: 'me', content: 'Bạn làm xong bài tập chưa?', time: new Date(Date.now() - 86400000).toISOString(), isMe: true },
                        { id: 2, sender: 'Phạm Văn D', content: 'Làm rồi bạn, cần mình giúp gì không?', time: new Date(Date.now() - 86000000).toISOString(), isMe: false },
                        { id: 3, sender: 'me', content: 'OK, hẹn gặp lại!', time: new Date(Date.now() - 85000000).toISOString(), isMe: true }
                    ]
                },
                {
                    id: 4,
                    name: 'CLB Lập trình',
                    avatar: '💻',
                    isGroup: true,
                    online: true,
                    members: ['Admin', 'Nguyễn Văn A', 'Trần B'],
                    messages: [
                        { id: 1, sender: 'Admin', content: 'Chào mừng các bạn đến với CLB Lập trình!', time: new Date(Date.now() - 172800000).toISOString(), isMe: false },
                        { id: 2, sender: 'Admin', content: 'Sự kiện Workshop React sắp diễn ra!', time: new Date(Date.now() - 86400000).toISOString(), isMe: false }
                    ]
                }
            ];
            setConversations(demoConversations);
            saveConversationsToStorage(demoConversations);
        }
    };

    const saveConversationsToStorage = async (newConversations) => {
        setConversations(newConversations);

        // Save to Electron database if available
        if (isElectron()) {
            try {
                await window.electronAPI.saveConversations(newConversations);
            } catch (error) {
                console.error('Error saving to Electron:', error);
            }
        }

        // Also save to localStorage as backup
        localStorage.setItem('sforum_conversations', JSON.stringify(newConversations));
    };

    const formatTime = (isoString) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Hôm qua';
        } else if (diffDays < 7) {
            return `${diffDays} ngày trước`;
        } else {
            return date.toLocaleDateString('vi-VN');
        }
    };

    const getLastMessage = (conv) => {
        if (conv.messages.length === 0) return '';
        const lastMsg = conv.messages[conv.messages.length - 1];
        const prefix = conv.isGroup && !lastMsg.isMe ? `${lastMsg.sender}: ` : '';
        return prefix + lastMsg.content;
    };

    const getLastTime = (conv) => {
        if (conv.messages.length === 0) return '';
        return formatTime(conv.messages[conv.messages.length - 1].time);
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim() || !selectedChat) return;

        const newMessage = {
            id: Date.now(),
            sender: 'me',
            senderName: user?.name || 'Bạn',
            content: message.trim(),
            time: new Date().toISOString(),
            isMe: true
        };

        // Update conversations
        const updatedConversations = conversations.map(conv => {
            if (conv.id === selectedChat.id) {
                return {
                    ...conv,
                    messages: [...conv.messages, newMessage]
                };
            }
            return conv;
        });

        // Update selected chat
        const updatedChat = {
            ...selectedChat,
            messages: [...selectedChat.messages, newMessage]
        };

        setSelectedChat(updatedChat);
        saveConversationsToStorage(updatedConversations);
        setMessage('');

        // Simulate reply after 2-5 seconds (for demo)
        if (!selectedChat.isGroup && Math.random() > 0.3) {
            setTimeout(() => {
                simulateReply(selectedChat.id, selectedChat.name);
            }, 2000 + Math.random() * 3000);
        }
    };

    const simulateReply = (chatId, senderName) => {
        const replies = [
            'OK bạn nhé! 👍',
            'Mình hiểu rồi!',
            'Cảm ơn bạn!',
            'Để mình xem nhé',
            'Được, mình sẽ làm',
            '👌',
            'Hay quá!',
            'Mình đồng ý!'
        ];

        const replyMessage = {
            id: Date.now(),
            sender: senderName,
            content: replies[Math.floor(Math.random() * replies.length)],
            time: new Date().toISOString(),
            isMe: false
        };

        setConversations(prev => {
            const updated = prev.map(conv => {
                if (conv.id === chatId) {
                    return {
                        ...conv,
                        messages: [...conv.messages, replyMessage]
                    };
                }
                return conv;
            });
            saveConversationsToStorage(updated);
            return updated;
        });

        // Update selected chat if still viewing
        setSelectedChat(prev => {
            if (prev && prev.id === chatId) {
                return {
                    ...prev,
                    messages: [...prev.messages, replyMessage]
                };
            }
            return prev;
        });
    };

    const handleSelectChat = (conv) => {
        setSelectedChat(conv);
    };

    const createNewConversation = (name) => {
        const newConv = {
            id: Date.now(),
            name: name,
            avatar: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
            isGroup: false,
            online: Math.random() > 0.5,
            messages: []
        };

        const updated = [newConv, ...conversations];
        saveConversations(updated);
        setSelectedChat(newConv);
        setShowNewChat(false);
    };

    const filteredConversations = conversations.filter(conv =>
        conv.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="messages-page">
            <div className="messages-container">
                {/* Sidebar - Conversations List */}
                <div className="conversations-sidebar">
                    <div className="sidebar-header">
                        <h2>Tin nhắn</h2>
                        <button className="new-chat-btn" onClick={() => setShowNewChat(true)} title="Tạo cuộc trò chuyện mới">
                            <Plus size={20} />
                        </button>
                    </div>

                    <div className="search-wrapper">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm cuộc trò chuyện..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="conversations-list">
                        {filteredConversations.map(conv => (
                            <div
                                key={conv.id}
                                className={`conversation-item ${selectedChat?.id === conv.id ? 'active' : ''}`}
                                onClick={() => handleSelectChat(conv)}
                            >
                                <div className="conv-avatar">
                                    {conv.isGroup ? (
                                        <span className="group-avatar">{conv.avatar}</span>
                                    ) : (
                                        <span className="user-avatar">{conv.avatar}</span>
                                    )}
                                    {conv.online && <span className="online-indicator"></span>}
                                </div>
                                <div className="conv-info">
                                    <div className="conv-header">
                                        <span className="conv-name">{conv.name}</span>
                                        <span className="conv-time">{getLastTime(conv)}</span>
                                    </div>
                                    <div className="conv-preview">
                                        <span className="last-message">{getLastMessage(conv)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    {selectedChat ? (
                        <>
                            <div className="chat-header">
                                <div className="chat-user-info">
                                    <div className="conv-avatar">
                                        {selectedChat.isGroup ? (
                                            <span className="group-avatar">{selectedChat.avatar}</span>
                                        ) : (
                                            <span className="user-avatar">{selectedChat.avatar}</span>
                                        )}
                                        {selectedChat.online && <span className="online-indicator"></span>}
                                    </div>
                                    <div>
                                        <h3>{selectedChat.name}</h3>
                                        <span className="status">
                                            {selectedChat.online ? 'Đang hoạt động' : 'Offline'}
                                        </span>
                                    </div>
                                </div>
                                <div className="chat-actions">
                                    <button className="icon-btn"><Phone size={20} /></button>
                                    <button className="icon-btn"><Video size={20} /></button>
                                    <button className="icon-btn"><MoreVertical size={20} /></button>
                                </div>
                            </div>

                            <div className="chat-messages">
                                {selectedChat.messages.length === 0 ? (
                                    <div className="no-messages">
                                        <p>Chưa có tin nhắn nào</p>
                                        <span>Gửi tin nhắn đầu tiên để bắt đầu cuộc trò chuyện!</span>
                                    </div>
                                ) : (
                                    selectedChat.messages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={`message ${msg.isMe ? 'sent' : 'received'}`}
                                        >
                                            {!msg.isMe && selectedChat.isGroup && (
                                                <div className="message-sender">{msg.sender}</div>
                                            )}
                                            {!msg.isMe && !selectedChat.isGroup && (
                                                <div className="message-avatar">{selectedChat.avatar}</div>
                                            )}
                                            <div className="message-bubble">
                                                <p>{msg.content}</p>
                                                <span className="message-time">
                                                    {formatTime(msg.time)}
                                                    {msg.isMe && <CheckCheck size={14} />}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <form className="chat-input" onSubmit={handleSendMessage}>
                                <button type="button" className="icon-btn">
                                    <Paperclip size={20} />
                                </button>
                                <button type="button" className="icon-btn">
                                    <Image size={20} />
                                </button>
                                <input
                                    type="text"
                                    placeholder="Nhập tin nhắn..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                                <button type="button" className="icon-btn">
                                    <Smile size={20} />
                                </button>
                                <button type="submit" className="send-btn" disabled={!message.trim()}>
                                    <Send size={20} />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="no-chat-selected">
                            <div className="no-chat-content">
                                <span className="no-chat-icon">💬</span>
                                <h3>Chọn một cuộc trò chuyện</h3>
                                <p>Chọn cuộc trò chuyện từ danh sách bên trái để bắt đầu nhắn tin</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* New Chat Modal */}
            {showNewChat && (
                <div className="modal-overlay" onClick={() => setShowNewChat(false)}>
                    <div className="new-chat-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Cuộc trò chuyện mới</h3>
                            <button className="close-btn" onClick={() => setShowNewChat(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <input
                                type="text"
                                placeholder="Nhập tên người nhận..."
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.target.value.trim()) {
                                        createNewConversation(e.target.value.trim());
                                    }
                                }}
                            />
                            <p className="hint">Nhấn Enter để tạo cuộc trò chuyện mới</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Messages;
