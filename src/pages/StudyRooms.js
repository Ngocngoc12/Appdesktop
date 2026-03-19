import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Video,
    Users,
    Lock,
    Globe,
    UserPlus,
    Plus,
    Search,
    MoreVertical,
    Copy,
    Trash2,
    Edit3,
    Clock,
    User,
    X,
    Check,
    Crown,
    BookOpen,
    Code,
    Calculator,
    Languages,
    Palette,
    Music,
    Atom,
    Briefcase
} from 'lucide-react';
import './StudyRooms.css';

// Room categories/subjects
const ROOM_CATEGORIES = [
    { id: 'general', name: 'Chung', icon: BookOpen, color: '#8b5cf6' },
    { id: 'programming', name: 'Lập trình', icon: Code, color: '#10b981' },
    { id: 'math', name: 'Toán học', icon: Calculator, color: '#3b82f6' },
    { id: 'language', name: 'Ngoại ngữ', icon: Languages, color: '#f59e0b' },
    { id: 'design', name: 'Thiết kế', icon: Palette, color: '#ec4899' },
    { id: 'music', name: 'Âm nhạc', icon: Music, color: '#06b6d4' },
    { id: 'science', name: 'Khoa học', icon: Atom, color: '#6366f1' },
    { id: 'career', name: 'Hướng nghiệp', icon: Briefcase, color: '#84cc16' },
];

// Room privacy types
const ROOM_TYPES = [
    { id: 'private', name: 'Riêng tư', icon: Lock, description: 'Chỉ mình bạn' },
    { id: 'friends', name: 'Bạn bè', icon: UserPlus, description: 'Mời bạn bè tham gia' },
    { id: 'public', name: 'Cộng đồng', icon: Globe, description: 'Ai cũng có thể tham gia' },
];

const StudyRooms = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('all'); // all, my-rooms, public
    const [searchQuery, setSearchQuery] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [rooms, setRooms] = useState([]);
    const [showRoomMenu, setShowRoomMenu] = useState(null);

    // New room form state
    const [newRoom, setNewRoom] = useState({
        name: '',
        description: '',
        category: 'general',
        type: 'friends',
        maxParticipants: 10,
        password: ''
    });

    // Load rooms from localStorage
    useEffect(() => {
        const savedRooms = localStorage.getItem('sforum_study_rooms');
        if (savedRooms) {
            setRooms(JSON.parse(savedRooms));
        } else {
            // Sample rooms
            const sampleRooms = [
                {
                    id: 'room-1',
                    name: 'Ôn thi Giải tích 1',
                    description: 'Cùng nhau ôn tập và giải bài tập Giải tích 1',
                    category: 'math',
                    type: 'public',
                    host: { id: 'user-1', name: 'Trần Văn Bình' },
                    participants: 12,
                    maxParticipants: 20,
                    isLive: true,
                    createdAt: new Date().toISOString(),
                },
                {
                    id: 'room-2',
                    name: 'Code Python cùng nhau',
                    description: 'Học Python từ cơ bản đến nâng cao',
                    category: 'programming',
                    type: 'public',
                    host: { id: 'user-2', name: 'Lê Thị Cẩm' },
                    participants: 8,
                    maxParticipants: 15,
                    isLive: true,
                    createdAt: new Date().toISOString(),
                },
                {
                    id: 'room-3',
                    name: 'IELTS Speaking Practice',
                    description: 'Luyện nói tiếng Anh mỗi ngày',
                    category: 'language',
                    type: 'public',
                    host: { id: 'user-3', name: 'Phạm Văn Đức' },
                    participants: 5,
                    maxParticipants: 8,
                    isLive: false,
                    createdAt: new Date().toISOString(),
                },
                {
                    id: 'room-4',
                    name: 'Nhóm đồ án CNPM',
                    description: 'Họp nhóm làm đồ án môn Công nghệ phần mềm',
                    category: 'programming',
                    type: 'friends',
                    host: { id: 'user-4', name: 'Hoàng Thị Oanh' },
                    participants: 4,
                    maxParticipants: 6,
                    isLive: true,
                    password: '123456',
                    createdAt: new Date().toISOString(),
                },
            ];
            setRooms(sampleRooms);
            localStorage.setItem('sforum_study_rooms', JSON.stringify(sampleRooms));
        }
    }, []);

    const saveRooms = (newRooms) => {
        setRooms(newRooms);
        localStorage.setItem('sforum_study_rooms', JSON.stringify(newRooms));
    };

    const createRoom = () => {
        if (!newRoom.name.trim()) return;

        const room = {
            id: `room-${Date.now()}`,
            ...newRoom,
            host: { id: user?.id || 'demo-1', name: user?.name || 'Bạn' },
            participants: 1,
            isLive: false,
            createdAt: new Date().toISOString(),
        };

        saveRooms([room, ...rooms]);
        setShowCreateModal(false);
        setNewRoom({
            name: '',
            description: '',
            category: 'general',
            type: 'friends',
            maxParticipants: 10,
            password: ''
        });
    };

    const deleteRoom = (roomId) => {
        if (window.confirm('Bạn có chắc muốn xóa phòng này?')) {
            saveRooms(rooms.filter(r => r.id !== roomId));
        }
        setShowRoomMenu(null);
    };

    const joinRoom = (room) => {
        if (room.type === 'friends' && room.password) {
            const password = prompt('Nhập mật khẩu phòng:');
            if (password !== room.password) {
                alert('Mật khẩu không đúng!');
                return;
            }
        }
        navigate(`/video-call?room=${room.id}&name=${encodeURIComponent(room.name)}`);
    };

    const copyRoomLink = (roomId) => {
        const link = `${window.location.origin}/#/video-call?room=${roomId}`;
        navigator.clipboard.writeText(link);
        alert('Đã sao chép link phòng!');
        setShowRoomMenu(null);
    };

    const getInitials = (name) => {
        return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    const getCategoryInfo = (categoryId) => {
        return ROOM_CATEGORIES.find(c => c.id === categoryId) || ROOM_CATEGORIES[0];
    };

    const getTypeInfo = (typeId) => {
        return ROOM_TYPES.find(t => t.id === typeId) || ROOM_TYPES[0];
    };

    // Filter rooms
    const filteredRooms = rooms.filter(room => {
        // Tab filter
        if (activeTab === 'my-rooms' && room.host.id !== (user?.id || 'demo-1')) return false;
        if (activeTab === 'public' && room.type !== 'public') return false;
        if (activeTab === 'live' && !room.isLive) return false;

        // Category filter
        if (selectedCategory !== 'all' && room.category !== selectedCategory) return false;

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return room.name.toLowerCase().includes(query) ||
                room.description?.toLowerCase().includes(query) ||
                room.host.name.toLowerCase().includes(query);
        }

        return true;
    });

    return (
        <div className="study-rooms-page">
            {/* Header */}
            <div className="rooms-header">
                <div className="header-content">
                    <h1>🏠 Phòng Học Nhóm</h1>
                    <p>Tạo hoặc tham gia phòng học cùng bạn bè và cộng đồng</p>
                </div>
                <button className="btn btn-primary create-room-btn" onClick={() => setShowCreateModal(true)}>
                    <Plus size={20} />
                    Tạo phòng mới
                </button>
            </div>

            {/* Search and Filter */}
            <div className="rooms-toolbar">
                <div className="search-box">
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm phòng học..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveTab('all')}
                    >
                        Tất cả
                    </button>
                    <button
                        className={`tab ${activeTab === 'live' ? 'active' : ''}`}
                        onClick={() => setActiveTab('live')}
                    >
                        <span className="live-dot"></span>
                        Đang học
                    </button>
                    <button
                        className={`tab ${activeTab === 'public' ? 'active' : ''}`}
                        onClick={() => setActiveTab('public')}
                    >
                        <Globe size={16} />
                        Cộng đồng
                    </button>
                    <button
                        className={`tab ${activeTab === 'my-rooms' ? 'active' : ''}`}
                        onClick={() => setActiveTab('my-rooms')}
                    >
                        <User size={16} />
                        Phòng của tôi
                    </button>
                </div>
            </div>

            {/* Categories */}
            <div className="categories-bar">
                <button
                    className={`category-chip ${selectedCategory === 'all' ? 'active' : ''}`}
                    onClick={() => setSelectedCategory('all')}
                >
                    Tất cả
                </button>
                {ROOM_CATEGORIES.map(cat => {
                    const Icon = cat.icon;
                    return (
                        <button
                            key={cat.id}
                            className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat.id)}
                            style={{ '--cat-color': cat.color }}
                        >
                            <Icon size={16} />
                            {cat.name}
                        </button>
                    );
                })}
            </div>

            {/* Rooms Grid */}
            <div className="rooms-grid">
                {filteredRooms.length === 0 ? (
                    <div className="no-rooms">
                        <Video size={48} />
                        <h3>Chưa có phòng nào</h3>
                        <p>Hãy tạo phòng mới hoặc thử tìm kiếm khác</p>
                        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                            <Plus size={18} />
                            Tạo phòng đầu tiên
                        </button>
                    </div>
                ) : (
                    filteredRooms.map(room => {
                        const category = getCategoryInfo(room.category);
                        const roomType = getTypeInfo(room.type);
                        const TypeIcon = roomType.icon;
                        const CategoryIcon = category.icon;
                        const isOwner = room.host.id === (user?.id || 'demo-1');

                        return (
                            <div key={room.id} className={`room-card ${room.isLive ? 'is-live' : ''}`}>
                                {room.isLive && (
                                    <div className="live-badge">
                                        <span className="live-dot"></span>
                                        LIVE
                                    </div>
                                )}

                                <div className="room-header">
                                    <div
                                        className="room-category-icon"
                                        style={{ background: category.color }}
                                    >
                                        <CategoryIcon size={20} />
                                    </div>
                                    <div className="room-type">
                                        <TypeIcon size={14} />
                                        {roomType.name}
                                    </div>
                                    {isOwner && (
                                        <div className="room-menu">
                                            <button onClick={() => setShowRoomMenu(showRoomMenu === room.id ? null : room.id)}>
                                                <MoreVertical size={18} />
                                            </button>
                                            {showRoomMenu === room.id && (
                                                <div className="room-menu-dropdown">
                                                    <button onClick={() => copyRoomLink(room.id)}>
                                                        <Copy size={14} />
                                                        Sao chép link
                                                    </button>
                                                    <button className="danger" onClick={() => deleteRoom(room.id)}>
                                                        <Trash2 size={14} />
                                                        Xóa phòng
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <h3 className="room-name">{room.name}</h3>
                                <p className="room-description">{room.description || 'Không có mô tả'}</p>

                                <div className="room-host">
                                    <div className="avatar avatar-sm">{getInitials(room.host.name)}</div>
                                    <span>{room.host.name}</span>
                                    {isOwner && <Crown size={14} className="crown-icon" />}
                                </div>

                                <div className="room-footer">
                                    <div className="room-stats">
                                        <span className="participants">
                                            <Users size={14} />
                                            {room.participants}/{room.maxParticipants}
                                        </span>
                                        {room.password && <Lock size={14} title="Có mật khẩu" />}
                                    </div>
                                    <button
                                        className="btn btn-primary join-btn"
                                        onClick={() => joinRoom(room)}
                                        disabled={room.participants >= room.maxParticipants}
                                    >
                                        <Video size={16} />
                                        Tham gia
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Create Room Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="create-room-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>🏠 Tạo phòng học mới</h2>
                            <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Room Name */}
                            <div className="form-group">
                                <label>Tên phòng *</label>
                                <input
                                    type="text"
                                    placeholder="VD: Ôn thi Toán cao cấp"
                                    value={newRoom.name}
                                    onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                                />
                            </div>

                            {/* Description */}
                            <div className="form-group">
                                <label>Mô tả</label>
                                <textarea
                                    placeholder="Mô tả ngắn về phòng học..."
                                    value={newRoom.description}
                                    onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                                    rows={2}
                                />
                            </div>

                            {/* Category */}
                            <div className="form-group">
                                <label>Chủ đề</label>
                                <div className="category-select">
                                    {ROOM_CATEGORIES.map(cat => {
                                        const Icon = cat.icon;
                                        return (
                                            <button
                                                key={cat.id}
                                                className={`category-option ${newRoom.category === cat.id ? 'selected' : ''}`}
                                                onClick={() => setNewRoom({ ...newRoom, category: cat.id })}
                                                style={{ '--cat-color': cat.color }}
                                            >
                                                <Icon size={18} />
                                                <span>{cat.name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Room Type */}
                            <div className="form-group">
                                <label>Loại phòng</label>
                                <div className="type-select">
                                    {ROOM_TYPES.map(type => {
                                        const Icon = type.icon;
                                        return (
                                            <button
                                                key={type.id}
                                                className={`type-option ${newRoom.type === type.id ? 'selected' : ''}`}
                                                onClick={() => setNewRoom({ ...newRoom, type: type.id })}
                                            >
                                                <Icon size={20} />
                                                <div className="type-info">
                                                    <span className="type-name">{type.name}</span>
                                                    <span className="type-desc">{type.description}</span>
                                                </div>
                                                {newRoom.type === type.id && <Check size={18} className="check-icon" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Password (for friends type) */}
                            {newRoom.type === 'friends' && (
                                <div className="form-group">
                                    <label>Mật khẩu phòng (tùy chọn)</label>
                                    <input
                                        type="text"
                                        placeholder="Để trống nếu không cần mật khẩu"
                                        value={newRoom.password}
                                        onChange={(e) => setNewRoom({ ...newRoom, password: e.target.value })}
                                    />
                                </div>
                            )}

                            {/* Max Participants */}
                            <div className="form-group">
                                <label>Số người tối đa</label>
                                <div className="max-participants-select">
                                    {[2, 5, 10, 15, 20, 30].map(num => (
                                        <button
                                            key={num}
                                            className={`num-option ${newRoom.maxParticipants === num ? 'selected' : ''}`}
                                            onClick={() => setNewRoom({ ...newRoom, maxParticipants: num })}
                                        >
                                            {num}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                                Hủy
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={createRoom}
                                disabled={!newRoom.name.trim()}
                            >
                                <Plus size={18} />
                                Tạo phòng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyRooms;
