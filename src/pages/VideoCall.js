import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    Phone,
    PhoneOff,
    Monitor,
    MonitorOff,
    MessageSquare,
    Users,
    Settings,
    MoreVertical,
    Copy,
    Send,
    Hand,
    Smile,
    Grid,
    Maximize2,
    Minimize2,
    X,
    Link as LinkIcon,
    Plus,
    LayoutGrid,
    ArrowRight,
    ArrowLeft,
    Edit3,
    Trash2,
    UserPlus,
    LogOut,
    Home,
    Shuffle
} from 'lucide-react';
import './VideoCall.css';

const VideoCall = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const roomId = searchParams.get('room') || generateRoomId();
    const { user } = useAuth();

    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isHandRaised, setIsHandRaised] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [showParticipants, setShowParticipants] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [chatMessage, setChatMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [isMeetingStarted, setIsMeetingStarted] = useState(false);
    const [copied, setCopied] = useState(false);

    // Breakout Rooms state
    const [showBreakoutRooms, setShowBreakoutRooms] = useState(false);
    const [breakoutRooms, setBreakoutRooms] = useState([]);
    const [currentRoom, setCurrentRoom] = useState(null); // null = main room
    const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [breakoutStarted, setBreakoutStarted] = useState(false);

    const localVideoRef = useRef(null);
    const [localStream, setLocalStream] = useState(null);

    // Simulated participants for demo
    const [participants, setParticipants] = useState([
        { id: 1, name: user?.name || 'Bạn', isHost: true, isMuted: false, isVideoOn: true, roomId: null },
        { id: 2, name: 'Trần Văn B', isHost: false, isMuted: true, isVideoOn: true, roomId: null },
        { id: 3, name: 'Lê Thị C', isHost: false, isMuted: false, isVideoOn: false, roomId: null },
        { id: 4, name: 'Phạm Văn D', isHost: false, isMuted: false, isVideoOn: true, roomId: null },
        { id: 5, name: 'Nguyễn Văn E', isHost: false, isMuted: true, isVideoOn: true, roomId: null },
        { id: 6, name: 'Hoàng Thị F', isHost: false, isMuted: false, isVideoOn: true, roomId: null },
        { id: 7, name: 'Vũ Minh G', isHost: false, isMuted: false, isVideoOn: false, roomId: null },
        { id: 8, name: 'Đặng Thị H', isHost: false, isMuted: true, isVideoOn: true, roomId: null },
    ]);

    function generateRoomId() {
        return 'sforum-' + Math.random().toString(36).substring(2, 8) + '-' +
            Math.random().toString(36).substring(2, 6);
    }

    const getInitials = (name) => {
        return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    // Start local video stream
    const startLocalStream = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            setLocalStream(stream);
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
            setIsMeetingStarted(true);
        } catch (error) {
            console.error('Error accessing media devices:', error);
            // Continue without camera/mic
            setIsMeetingStarted(true);
        }
    };

    const toggleVideo = () => {
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOn(videoTrack.enabled);
            }
        } else {
            setIsVideoOn(!isVideoOn);
        }
    };

    const toggleAudio = () => {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsAudioOn(audioTrack.enabled);
            }
        } else {
            setIsAudioOn(!isAudioOn);
        }
    };

    const toggleScreenShare = async () => {
        if (!isScreenSharing) {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true
                });
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = screenStream;
                }
                setIsScreenSharing(true);

                screenStream.getVideoTracks()[0].onended = () => {
                    if (localStream && localVideoRef.current) {
                        localVideoRef.current.srcObject = localStream;
                    }
                    setIsScreenSharing(false);
                };
            } catch (error) {
                console.error('Error sharing screen:', error);
            }
        } else {
            if (localStream && localVideoRef.current) {
                localVideoRef.current.srcObject = localStream;
            }
            setIsScreenSharing(false);
        }
    };

    const endCall = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        navigate('/');
    };

    const copyMeetingLink = () => {
        const link = `${window.location.origin}/#/video-call?room=${roomId}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (!chatMessage.trim()) return;

        setMessages(prev => [...prev, {
            id: Date.now(),
            sender: user?.name || 'Bạn',
            content: chatMessage,
            time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        }]);
        setChatMessage('');
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Breakout Rooms Functions
    const createBreakoutRoom = () => {
        if (!newRoomName.trim()) return;

        const newRoom = {
            id: `room-${Date.now()}`,
            name: newRoomName,
            participants: []
        };

        setBreakoutRooms(prev => [...prev, newRoom]);
        setNewRoomName('');
        setShowCreateRoomModal(false);
    };

    const createMultipleRooms = (count) => {
        const newRooms = [];
        for (let i = 1; i <= count; i++) {
            newRooms.push({
                id: `room-${Date.now()}-${i}`,
                name: `Nhóm ${breakoutRooms.length + i}`,
                participants: []
            });
        }
        setBreakoutRooms(prev => [...prev, ...newRooms]);
    };

    const deleteBreakoutRoom = (roomId) => {
        // Move participants back to main room
        setParticipants(prev => prev.map(p =>
            p.roomId === roomId ? { ...p, roomId: null } : p
        ));
        setBreakoutRooms(prev => prev.filter(r => r.id !== roomId));
    };

    const assignParticipantToRoom = (participantId, roomId) => {
        setParticipants(prev => prev.map(p =>
            p.id === participantId ? { ...p, roomId } : p
        ));
    };

    const autoAssignParticipants = () => {
        if (breakoutRooms.length === 0) return;

        const availableParticipants = participants.filter(p => !p.isHost);
        const shuffled = [...availableParticipants].sort(() => Math.random() - 0.5);

        const updatedParticipants = participants.map(p => {
            if (p.isHost) return p;
            const index = shuffled.findIndex(sp => sp.id === p.id);
            const roomIndex = index % breakoutRooms.length;
            return { ...p, roomId: breakoutRooms[roomIndex].id };
        });

        setParticipants(updatedParticipants);
    };

    const startBreakoutRooms = () => {
        setBreakoutStarted(true);
        // Host stays in main room but can visit any room
    };

    const stopBreakoutRooms = () => {
        setBreakoutStarted(false);
        setCurrentRoom(null);
        // Move all participants back to main room
        setParticipants(prev => prev.map(p => ({ ...p, roomId: null })));
    };

    const joinRoom = (roomId) => {
        setCurrentRoom(roomId);
        // Update current user's room
        setParticipants(prev => prev.map(p =>
            p.id === 1 ? { ...p, roomId } : p
        ));
    };

    const leaveBreakoutRoom = () => {
        setCurrentRoom(null);
        setParticipants(prev => prev.map(p =>
            p.id === 1 ? { ...p, roomId: null } : p
        ));
    };

    const getParticipantsInRoom = (roomId) => {
        return participants.filter(p => p.roomId === roomId);
    };

    const getParticipantsInMainRoom = () => {
        return participants.filter(p => p.roomId === null);
    };

    const getCurrentRoomParticipants = () => {
        if (currentRoom === null) {
            return getParticipantsInMainRoom();
        }
        return getParticipantsInRoom(currentRoom);
    };

    const getCurrentRoomName = () => {
        if (currentRoom === null) return 'Phòng chính';
        const room = breakoutRooms.find(r => r.id === currentRoom);
        return room ? room.name : 'Phòng chính';
    };

    useEffect(() => {
        return () => {
            if (localStream) {
                localStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [localStream]);

    // Pre-meeting screen
    if (!isMeetingStarted) {
        return (
            <div className="video-call-page pre-meeting">
                <div className="pre-meeting-container">
                    <div className="preview-section">
                        <div className="video-preview">
                            <video ref={localVideoRef} autoPlay muted playsInline />
                            {!isVideoOn && (
                                <div className="video-off-placeholder">
                                    <div className="avatar avatar-xl">{getInitials(user?.name)}</div>
                                </div>
                            )}
                        </div>
                        <div className="preview-controls">
                            <button
                                className={`control-btn ${!isAudioOn ? 'off' : ''}`}
                                onClick={toggleAudio}
                            >
                                {isAudioOn ? <Mic size={20} /> : <MicOff size={20} />}
                            </button>
                            <button
                                className={`control-btn ${!isVideoOn ? 'off' : ''}`}
                                onClick={toggleVideo}
                            >
                                {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="join-section">
                        <h1>🎥 Video Call Học Nhóm</h1>
                        <p>Sẵn sàng tham gia cuộc họp?</p>

                        <div className="room-info">
                            <div className="room-id">
                                <LinkIcon size={18} />
                                <span>{roomId}</span>
                                <button onClick={copyMeetingLink}>
                                    <Copy size={16} />
                                    {copied ? 'Đã sao chép!' : 'Sao chép'}
                                </button>
                            </div>
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={startLocalStream}>
                            <Video size={20} />
                            Tham gia ngay
                        </button>

                        <button className="btn btn-secondary" onClick={() => navigate('/')}>
                            Quay lại
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`video-call-page ${isFullscreen ? 'fullscreen' : ''}`}>
            {/* Main Video Grid */}
            <div className={`video-grid ${showChat || showParticipants || showBreakoutRooms ? 'with-sidebar' : ''}`}>
                {/* Current Room Indicator */}
                {breakoutStarted && (
                    <div className="current-room-indicator">
                        <LayoutGrid size={18} />
                        <span>{getCurrentRoomName()}</span>
                        {currentRoom !== null && (
                            <button className="leave-room-btn" onClick={leaveBreakoutRoom}>
                                <LogOut size={16} />
                                Về phòng chính
                            </button>
                        )}
                    </div>
                )}

                {/* Main/Active Speaker */}
                <div className="video-item main-video">
                    <video ref={localVideoRef} autoPlay muted playsInline />
                    {!isVideoOn && !isScreenSharing && (
                        <div className="video-off-placeholder">
                            <div className="avatar avatar-xl">{getInitials(user?.name)}</div>
                        </div>
                    )}
                    <div className="video-label">
                        <span>{user?.name || 'Bạn'} {isScreenSharing ? '(Đang chia sẻ màn hình)' : ''}</span>
                        {!isAudioOn && <MicOff size={14} />}
                    </div>
                    {isHandRaised && (
                        <div className="hand-raised">
                            <Hand size={24} />
                        </div>
                    )}
                </div>

                {/* Other Participants in current room */}
                <div className="participants-grid">
                    {getCurrentRoomParticipants().filter(p => p.id !== 1).map(participant => (
                        <div key={participant.id} className="video-item">
                            {participant.isVideoOn ? (
                                <div className="participant-video-placeholder">
                                    <div className="avatar">{getInitials(participant.name)}</div>
                                </div>
                            ) : (
                                <div className="video-off-placeholder small">
                                    <div className="avatar">{getInitials(participant.name)}</div>
                                </div>
                            )}
                            <div className="video-label">
                                <span>{participant.name}</span>
                                {participant.isMuted && <MicOff size={14} />}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Breakout Rooms Quick Access (when breakout started) */}
                {breakoutStarted && participants.find(p => p.id === 1)?.isHost && (
                    <div className="breakout-rooms-quick-nav">
                        <div className="quick-nav-title">Phòng học nhóm:</div>
                        <div className="quick-nav-rooms">
                            <button
                                className={`quick-nav-room ${currentRoom === null ? 'active' : ''}`}
                                onClick={() => joinRoom(null)}
                            >
                                <Home size={14} />
                                Phòng chính ({getParticipantsInMainRoom().length})
                            </button>
                            {breakoutRooms.map(room => (
                                <button
                                    key={room.id}
                                    className={`quick-nav-room ${currentRoom === room.id ? 'active' : ''}`}
                                    onClick={() => joinRoom(room.id)}
                                >
                                    <Users size={14} />
                                    {room.name} ({getParticipantsInRoom(room.id).length})
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Top Bar */}
            <div className="video-top-bar">
                <div className="meeting-info">
                    <span className="room-code">{roomId}</span>
                    <button className="icon-btn" onClick={copyMeetingLink} title="Sao chép link">
                        <Copy size={18} />
                    </button>
                </div>
                <div className="meeting-time">
                    {new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="top-actions">
                    <button className="icon-btn" onClick={toggleFullscreen}>
                        {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                    </button>
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="video-controls">
                <div className="controls-left">
                    <div className="meeting-duration">
                        <span>Cuộc họp học nhóm</span>
                    </div>
                </div>

                <div className="controls-center">
                    <button
                        className={`control-btn ${!isAudioOn ? 'off' : ''}`}
                        onClick={toggleAudio}
                        title={isAudioOn ? 'Tắt mic' : 'Bật mic'}
                    >
                        {isAudioOn ? <Mic size={22} /> : <MicOff size={22} />}
                    </button>

                    <button
                        className={`control-btn ${!isVideoOn ? 'off' : ''}`}
                        onClick={toggleVideo}
                        title={isVideoOn ? 'Tắt camera' : 'Bật camera'}
                    >
                        {isVideoOn ? <Video size={22} /> : <VideoOff size={22} />}
                    </button>

                    <button
                        className={`control-btn ${isScreenSharing ? 'active' : ''}`}
                        onClick={toggleScreenShare}
                        title={isScreenSharing ? 'Dừng chia sẻ' : 'Chia sẻ màn hình'}
                    >
                        {isScreenSharing ? <MonitorOff size={22} /> : <Monitor size={22} />}
                    </button>

                    <button
                        className={`control-btn ${isHandRaised ? 'active' : ''}`}
                        onClick={() => setIsHandRaised(!isHandRaised)}
                        title={isHandRaised ? 'Hạ tay' : 'Giơ tay'}
                    >
                        <Hand size={22} />
                    </button>

                    <button
                        className="control-btn end-call"
                        onClick={endCall}
                        title="Kết thúc cuộc gọi"
                    >
                        <PhoneOff size={22} />
                    </button>
                </div>

                <div className="controls-right">
                    <button
                        className={`control-btn ${showBreakoutRooms ? 'active' : ''}`}
                        onClick={() => { setShowBreakoutRooms(!showBreakoutRooms); setShowParticipants(false); setShowChat(false); }}
                        title="Phòng học nhóm"
                    >
                        <LayoutGrid size={22} />
                        {breakoutRooms.length > 0 && <span className="badge">{breakoutRooms.length}</span>}
                    </button>

                    <button
                        className={`control-btn ${showParticipants ? 'active' : ''}`}
                        onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); setShowBreakoutRooms(false); }}
                        title="Người tham gia"
                    >
                        <Users size={22} />
                        <span className="badge">{participants.length}</span>
                    </button>

                    <button
                        className={`control-btn ${showChat ? 'active' : ''}`}
                        onClick={() => { setShowChat(!showChat); setShowParticipants(false); setShowBreakoutRooms(false); }}
                        title="Tin nhắn"
                    >
                        <MessageSquare size={22} />
                        {messages.length > 0 && <span className="badge">{messages.length}</span>}
                    </button>
                </div>
            </div>

            {/* Sidebar - Participants */}
            {showParticipants && (
                <div className="video-sidebar">
                    <div className="sidebar-header">
                        <h3>Người tham gia ({participants.length})</h3>
                        <button onClick={() => setShowParticipants(false)}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="participants-list">
                        {participants.map(p => (
                            <div key={p.id} className="participant-item">
                                <div className="avatar avatar-sm">{getInitials(p.name)}</div>
                                <div className="participant-info">
                                    <span>{p.name}</span>
                                    {p.isHost && <span className="host-badge">Chủ phòng</span>}
                                </div>
                                <div className="participant-status">
                                    {p.isMuted ? <MicOff size={16} /> : <Mic size={16} />}
                                    {p.isVideoOn ? <Video size={16} /> : <VideoOff size={16} />}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="btn btn-outline invite-btn">
                        <Plus size={18} />
                        Mời người khác
                    </button>
                </div>
            )}

            {/* Sidebar - Chat */}
            {showChat && (
                <div className="video-sidebar">
                    <div className="sidebar-header">
                        <h3>Tin nhắn trong cuộc họp</h3>
                        <button onClick={() => setShowChat(false)}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="chat-messages">
                        {messages.length === 0 ? (
                            <div className="no-messages">
                                <MessageSquare size={40} />
                                <p>Chưa có tin nhắn nào</p>
                            </div>
                        ) : (
                            messages.map(msg => (
                                <div key={msg.id} className="chat-message">
                                    <div className="message-header">
                                        <span className="sender">{msg.sender}</span>
                                        <span className="time">{msg.time}</span>
                                    </div>
                                    <p>{msg.content}</p>
                                </div>
                            ))
                        )}
                    </div>
                    <form className="chat-input" onSubmit={sendMessage}>
                        <input
                            type="text"
                            placeholder="Gửi tin nhắn..."
                            value={chatMessage}
                            onChange={(e) => setChatMessage(e.target.value)}
                        />
                        <button type="submit" disabled={!chatMessage.trim()}>
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}

            {/* Sidebar - Breakout Rooms */}
            {showBreakoutRooms && (
                <div className="video-sidebar breakout-sidebar">
                    <div className="sidebar-header">
                        <h3>🏠 Phòng học nhóm</h3>
                        <button onClick={() => setShowBreakoutRooms(false)}>
                            <X size={20} />
                        </button>
                    </div>

                    {!breakoutStarted ? (
                        <>
                            {/* Setup Breakout Rooms */}
                            <div className="breakout-setup">
                                <p className="breakout-description">
                                    Chia người tham gia thành các nhóm nhỏ để thảo luận riêng.
                                </p>

                                {/* Quick Create */}
                                <div className="quick-create-rooms">
                                    <span>Tạo nhanh:</span>
                                    <div className="quick-create-buttons">
                                        {[2, 3, 4, 5].map(num => (
                                            <button
                                                key={num}
                                                className="quick-create-btn"
                                                onClick={() => createMultipleRooms(num)}
                                            >
                                                {num} nhóm
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Created Rooms List */}
                                <div className="breakout-rooms-list">
                                    <div className="rooms-header">
                                        <span>Các phòng đã tạo ({breakoutRooms.length})</span>
                                        <button
                                            className="add-room-btn"
                                            onClick={() => setShowCreateRoomModal(true)}
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>

                                    {breakoutRooms.length === 0 ? (
                                        <div className="no-rooms">
                                            <LayoutGrid size={32} />
                                            <p>Chưa có phòng nào</p>
                                            <span>Tạo phòng để chia nhóm học</span>
                                        </div>
                                    ) : (
                                        <div className="rooms-list">
                                            {breakoutRooms.map(room => (
                                                <div key={room.id} className="room-item">
                                                    <div className="room-header">
                                                        <span className="room-name">{room.name}</span>
                                                        <div className="room-actions">
                                                            <button
                                                                className="room-action-btn"
                                                                onClick={() => deleteBreakoutRoom(room.id)}
                                                                title="Xóa phòng"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="room-participants">
                                                        {getParticipantsInRoom(room.id).length === 0 ? (
                                                            <span className="no-participants">Chưa có ai</span>
                                                        ) : (
                                                            getParticipantsInRoom(room.id).map(p => (
                                                                <div key={p.id} className="room-participant">
                                                                    <div className="avatar avatar-xs">{getInitials(p.name)}</div>
                                                                    <span>{p.name}</span>
                                                                    <button
                                                                        className="remove-participant"
                                                                        onClick={() => assignParticipantToRoom(p.id, null)}
                                                                    >
                                                                        <X size={12} />
                                                                    </button>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>

                                                    {/* Assign dropdown */}
                                                    <div className="assign-participant">
                                                        <select
                                                            onChange={(e) => {
                                                                if (e.target.value) {
                                                                    assignParticipantToRoom(parseInt(e.target.value), room.id);
                                                                    e.target.value = '';
                                                                }
                                                            }}
                                                            defaultValue=""
                                                        >
                                                            <option value="">+ Thêm người</option>
                                                            {participants
                                                                .filter(p => p.roomId === null && !p.isHost)
                                                                .map(p => (
                                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                                ))
                                                            }
                                                        </select>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Unassigned Participants */}
                                {breakoutRooms.length > 0 && (
                                    <div className="unassigned-section">
                                        <div className="unassigned-header">
                                            <span>Chưa phân nhóm ({participants.filter(p => p.roomId === null && !p.isHost).length})</span>
                                            <button
                                                className="auto-assign-btn"
                                                onClick={autoAssignParticipants}
                                                title="Phân ngẫu nhiên"
                                            >
                                                <Shuffle size={14} />
                                                Tự động
                                            </button>
                                        </div>
                                        <div className="unassigned-list">
                                            {participants
                                                .filter(p => p.roomId === null && !p.isHost)
                                                .map(p => (
                                                    <div key={p.id} className="unassigned-participant">
                                                        <div className="avatar avatar-xs">{getInitials(p.name)}</div>
                                                        <span>{p.name}</span>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </div>
                                )}

                                {/* Start Button */}
                                {breakoutRooms.length > 0 && (
                                    <button
                                        className="btn btn-primary start-breakout-btn"
                                        onClick={startBreakoutRooms}
                                    >
                                        <LayoutGrid size={18} />
                                        Bắt đầu chia nhóm
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Breakout Rooms Active */}
                            <div className="breakout-active">
                                <div className="breakout-status">
                                    <div className="status-indicator active"></div>
                                    <span>Đang hoạt động</span>
                                </div>

                                <div className="active-rooms-list">
                                    {/* Main Room */}
                                    <div className={`active-room-item ${currentRoom === null ? 'current' : ''}`}>
                                        <div className="active-room-header">
                                            <Home size={16} />
                                            <span>Phòng chính</span>
                                            <span className="participant-count">
                                                {getParticipantsInMainRoom().length} người
                                            </span>
                                        </div>
                                        {currentRoom !== null && (
                                            <button
                                                className="join-room-btn"
                                                onClick={() => joinRoom(null)}
                                            >
                                                Vào
                                            </button>
                                        )}
                                    </div>

                                    {/* Breakout Rooms */}
                                    {breakoutRooms.map(room => (
                                        <div
                                            key={room.id}
                                            className={`active-room-item ${currentRoom === room.id ? 'current' : ''}`}
                                        >
                                            <div className="active-room-header">
                                                <Users size={16} />
                                                <span>{room.name}</span>
                                                <span className="participant-count">
                                                    {getParticipantsInRoom(room.id).length} người
                                                </span>
                                            </div>
                                            <div className="active-room-participants">
                                                {getParticipantsInRoom(room.id).map(p => (
                                                    <div key={p.id} className="mini-avatar" title={p.name}>
                                                        {getInitials(p.name)}
                                                    </div>
                                                ))}
                                            </div>
                                            {currentRoom !== room.id && (
                                                <button
                                                    className="join-room-btn"
                                                    onClick={() => joinRoom(room.id)}
                                                >
                                                    Vào
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <button
                                    className="btn btn-danger stop-breakout-btn"
                                    onClick={stopBreakoutRooms}
                                >
                                    <X size={18} />
                                    Kết thúc chia nhóm
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Create Room Modal */}
            {showCreateRoomModal && (
                <div className="modal-overlay" onClick={() => setShowCreateRoomModal(false)}>
                    <div className="create-room-modal" onClick={e => e.stopPropagation()}>
                        <h3>Tạo phòng mới</h3>
                        <input
                            type="text"
                            placeholder="Tên phòng (VD: Nhóm 1)"
                            value={newRoomName}
                            onChange={(e) => setNewRoomName(e.target.value)}
                            autoFocus
                        />
                        <div className="modal-actions">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowCreateRoomModal(false)}
                            >
                                Hủy
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={createBreakoutRoom}
                                disabled={!newRoomName.trim()}
                            >
                                Tạo phòng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VideoCall;
