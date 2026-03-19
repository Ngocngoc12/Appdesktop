import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import aiService from '../services/aiService';
import {
    Bot,
    Send,
    X,
    Minimize2,
    Maximize2,
    Sparkles,
    BookOpen,
    Code,
    Calculator,
    Languages,
    Lightbulb,
    RefreshCw,
    Copy,
    Check,
    MessageSquare,
    Settings,
    Key,
    ExternalLink
} from 'lucide-react';
import './AIChat.css';

const AIChat = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [apiKey, setApiKey] = useState('');
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const [copiedId, setCopiedId] = useState(null);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const quickActions = [
        { icon: BookOpen, label: 'Giải thích bài học', prompt: 'Giải thích cho mình về ' },
        { icon: Code, label: 'Hỗ trợ code', prompt: 'Giúp mình viết code ' },
        { icon: Calculator, label: 'Giải bài tập', prompt: 'Giải bài tập: ' },
        { icon: Languages, label: 'Dịch văn bản', prompt: 'Dịch sang tiếng Anh: ' },
    ];

    useEffect(() => {
        // Load API key
        setApiKey(aiService.getApiKey());

        // Initialize welcome message
        setMessages([{
            id: 1,
            role: 'assistant',
            content: getWelcomeMessage(),
            time: new Date()
        }]);
    }, [user]);

    const getWelcomeMessage = () => {
        const hasKey = aiService.hasApiKey();
        return `Xin chào ${user?.name || 'bạn'}! 👋 Mình là **AI Assistant** của Sforum.

${hasKey ? '✅ **Gemini API đã được kết nối!** Mình sẵn sàng trả lời mọi câu hỏi của bạn.' : '⚠️ **Chưa có API key.** Click vào ⚙️ để thêm Gemini API key (miễn phí) và mình sẽ thông minh hơn!'}

Mình có thể giúp bạn:
- 📚 Giải thích khái niệm, bài học
- 💻 Hỗ trợ lập trình, debug code
- 🔢 Giải bài tập Toán, Lý, Hóa
- 🌍 Dịch thuật, học ngoại ngữ
- 💡 Gợi ý ý tưởng, brainstorm

Hãy hỏi mình bất cứ điều gì nhé!`;
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && !isMinimized && !showSettings) {
            inputRef.current?.focus();
        }
    }, [isOpen, isMinimized, showSettings]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!message.trim() || isTyping) return;

        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: message,
            time: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setMessage('');
        setIsTyping(true);
        setError(null);

        try {
            const aiResponse = await aiService.sendMessage(message);

            setMessages(prev => [...prev, {
                id: Date.now(),
                role: 'assistant',
                content: aiResponse,
                time: new Date()
            }]);
        } catch (err) {
            setError(err.message);
            setMessages(prev => [...prev, {
                id: Date.now(),
                role: 'assistant',
                content: `❌ **Lỗi:** ${err.message}\n\nVui lòng kiểm tra lại API key hoặc thử lại sau.`,
                time: new Date(),
                isError: true
            }]);
        }

        setIsTyping(false);
    };

    const handleQuickAction = (prompt) => {
        setMessage(prompt);
        inputRef.current?.focus();
    };

    const copyMessage = async (id, content) => {
        try {
            await navigator.clipboard.writeText(content);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            // Fallback for environments where Clipboard API is blocked
            const textArea = document.createElement('textarea');
            textArea.value = content;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                setCopiedId(id);
                setTimeout(() => setCopiedId(null), 2000);
            } catch (e) {
                console.error('Copy failed:', e);
            }
            document.body.removeChild(textArea);
        }
    };

    const clearChat = () => {
        aiService.clearHistory();
        setMessages([{
            id: Date.now(),
            role: 'assistant',
            content: `Cuộc trò chuyện đã được làm mới! 🔄\n\nMình sẵn sàng hỗ trợ bạn. Hãy hỏi bất cứ điều gì!`,
            time: new Date()
        }]);
    };

    const saveApiKey = () => {
        aiService.setApiKey(apiKey);
        setShowSettings(false);
        setMessages([{
            id: Date.now(),
            role: 'assistant',
            content: apiKey && apiKey.length > 10
                ? `✅ **API key đã được lưu!**\n\nBây giờ mình có thể trả lời thông minh hơn rồi. Hãy thử hỏi mình điều gì đó! 🚀`
                : `⚠️ **API key đã bị xóa.**\n\nMình sẽ sử dụng câu trả lời mẫu. Thêm API key để có trải nghiệm tốt hơn!`,
            time: new Date()
        }]);
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Render markdown-like content
    const renderContent = (content) => {
        let html = content
            .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/\*([^*]+)\*/g, '<em>$1</em>')
            .replace(/### (.+)/g, '<h4>$1</h4>')
            .replace(/## (.+)/g, '<h3>$1</h3>')
            .replace(/\n/g, '<br/>');

        return <div dangerouslySetInnerHTML={{ __html: html }} />;
    };

    if (!isOpen) {
        return (
            <button className="ai-chat-fab" onClick={() => setIsOpen(true)}>
                <Bot size={28} />
                <span className="fab-label">AI Assistant</span>
                <span className="fab-pulse"></span>
            </button>
        );
    }

    if (isMinimized) {
        return (
            <div className="ai-chat-minimized" onClick={() => setIsMinimized(false)}>
                <Bot size={24} />
                <span>AI Assistant</span>
                <Maximize2 size={18} />
            </div>
        );
    }

    return (
        <div className="ai-chat-container">
            {/* Header */}
            <div className="ai-chat-header">
                <div className="header-info">
                    <div className="ai-avatar">
                        <Bot size={24} />
                        <span className={`online-dot ${aiService.hasApiKey() ? 'connected' : ''}`}></span>
                    </div>
                    <div>
                        <h3>AI Assistant</h3>
                        <span className="status">
                            {aiService.hasApiKey() ? '🟢 Gemini Connected' : '🟡 Offline Mode'}
                        </span>
                    </div>
                </div>
                <div className="header-actions">
                    <button onClick={() => setShowSettings(!showSettings)} title="Cài đặt API">
                        <Settings size={18} />
                    </button>
                    <button onClick={clearChat} title="Làm mới">
                        <RefreshCw size={18} />
                    </button>
                    <button onClick={() => setIsMinimized(true)} title="Thu nhỏ">
                        <Minimize2 size={18} />
                    </button>
                    <button onClick={() => setIsOpen(false)} title="Đóng">
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Settings Panel */}
            {showSettings && (
                <div className="ai-settings-panel">
                    <div className="settings-header">
                        <Key size={18} />
                        <span>Cài đặt Gemini API</span>
                    </div>
                    <p className="settings-desc">
                        Để AI trả lời thông minh hơn, hãy thêm API key từ Google AI Studio (miễn phí).
                    </p>
                    <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="get-key-link"
                    >
                        <ExternalLink size={14} />
                        Lấy API Key miễn phí
                    </a>
                    <input
                        type="password"
                        placeholder="Nhập Gemini API Key..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="api-key-input"
                    />
                    <div className="settings-actions">
                        <button onClick={() => setShowSettings(false)} className="btn-cancel">
                            Hủy
                        </button>
                        <button onClick={saveApiKey} className="btn-save">
                            Lưu
                        </button>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            {!showSettings && (
                <div className="ai-quick-actions">
                    {quickActions.map((action, index) => (
                        <button
                            key={index}
                            className="quick-action-btn"
                            onClick={() => handleQuickAction(action.prompt)}
                        >
                            <action.icon size={14} />
                            {action.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Messages */}
            {!showSettings && (
                <div className="ai-chat-messages">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`ai-message ${msg.role} ${msg.isError ? 'error' : ''}`}>
                            {msg.role === 'assistant' && (
                                <div className="message-avatar">
                                    <Bot size={20} />
                                </div>
                            )}
                            <div className="message-content">
                                <div className="message-bubble">
                                    {renderContent(msg.content)}
                                </div>
                                <div className="message-meta">
                                    <span className="time">{formatTime(msg.time)}</span>
                                    {msg.role === 'assistant' && (
                                        <button
                                            className="copy-btn"
                                            onClick={() => copyMessage(msg.id, msg.content)}
                                        >
                                            {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {isTyping && (
                        <div className="ai-message assistant">
                            <div className="message-avatar">
                                <Bot size={20} />
                            </div>
                            <div className="message-content">
                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            )}

            {/* Input */}
            {!showSettings && (
                <form className="ai-chat-input" onSubmit={handleSend}>
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Hỏi bất cứ điều gì..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <button type="submit" disabled={!message.trim() || isTyping}>
                        <Send size={20} />
                    </button>
                </form>
            )}

            {/* Footer */}
            <div className="ai-chat-footer">
                <Sparkles size={12} />
                <span>Powered by {aiService.hasApiKey() ? 'Google Gemini' : 'Sforum AI'}</span>
            </div>
        </div>
    );
};

export default AIChat;
