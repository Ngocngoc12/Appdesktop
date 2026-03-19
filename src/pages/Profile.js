import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForum } from '../context/ForumContext';
import PostCard from '../components/PostCard';
import {
    User,
    Mail,
    GraduationCap,
    Calendar,
    Award,
    Edit,
    Camera,
    FileText,
    Heart,
    MessageCircle,
    Settings
} from 'lucide-react';
import './Profile.css';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const { posts } = useForum();
    const [activeTab, setActiveTab] = useState('posts');
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        name: user?.name || '',
        faculty: user?.faculty || '',
        bio: user?.bio || ''
    });

    const userPosts = posts.filter(post => post.author.id === user?.id);
    const likedPosts = posts.filter(post => post.likes > 0).slice(0, 5); // Demo

    const getInitials = (name) => {
        return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    const formatDate = (dateString) => {
        try {
            return new Date(dateString).toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return 'N/A';
        }
    };

    const handleSaveProfile = () => {
        updateProfile(editData);
        setIsEditing(false);
    };

    const stats = {
        posts: userPosts.length,
        likes: userPosts.reduce((acc, post) => acc + post.likes, 0),
        comments: userPosts.reduce((acc, post) => acc + (post.comments?.length || 0), 0)
    };

    return (
        <div className="profile-page">
            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-cover"></div>
                <div className="profile-info">
                    <div className="avatar-wrapper">
                        <div className="avatar avatar-xl">
                            {getInitials(user?.name)}
                        </div>
                        <button className="avatar-edit-btn">
                            <Camera size={16} />
                        </button>
                    </div>

                    <div className="profile-details">
                        {isEditing ? (
                            <div className="edit-form">
                                <input
                                    type="text"
                                    value={editData.name}
                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                    placeholder="Họ và tên"
                                    className="form-control"
                                />
                                <input
                                    type="text"
                                    value={editData.faculty}
                                    onChange={(e) => setEditData({ ...editData, faculty: e.target.value })}
                                    placeholder="Khoa/Ngành"
                                    className="form-control"
                                />
                                <textarea
                                    value={editData.bio}
                                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                                    placeholder="Giới thiệu bản thân..."
                                    className="form-control"
                                    rows={3}
                                />
                                <div className="edit-actions">
                                    <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                                        Hủy
                                    </button>
                                    <button className="btn btn-primary" onClick={handleSaveProfile}>
                                        Lưu thay đổi
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h1>{user?.name}</h1>
                                <p className="user-bio">{user?.bio || 'Chưa có giới thiệu'}</p>

                                <div className="user-meta">
                                    <span>
                                        <Mail size={16} />
                                        {user?.email}
                                    </span>
                                    <span>
                                        <GraduationCap size={16} />
                                        {user?.studentId}
                                    </span>
                                    <span>
                                        <User size={16} />
                                        {user?.faculty}
                                    </span>
                                    <span>
                                        <Calendar size={16} />
                                        Tham gia {formatDate(user?.joinDate)}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    {!isEditing && (
                        <button className="btn btn-outline edit-profile-btn" onClick={() => setIsEditing(true)}>
                            <Edit size={18} />
                            Chỉnh sửa
                        </button>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="profile-stats">
                <div className="stat-item">
                    <FileText size={24} />
                    <div>
                        <strong>{stats.posts}</strong>
                        <span>Bài viết</span>
                    </div>
                </div>
                <div className="stat-item">
                    <Heart size={24} />
                    <div>
                        <strong>{stats.likes}</strong>
                        <span>Lượt thích</span>
                    </div>
                </div>
                <div className="stat-item">
                    <MessageCircle size={24} />
                    <div>
                        <strong>{stats.comments}</strong>
                        <span>Bình luận</span>
                    </div>
                </div>
                <div className="stat-item">
                    <Award size={24} />
                    <div>
                        <strong>{user?.points || 0}</strong>
                        <span>Điểm</span>
                    </div>
                </div>
            </div>

            {/* Badges */}
            {user?.badges && user.badges.length > 0 && (
                <div className="profile-badges">
                    <h3>Huy hiệu</h3>
                    <div className="badges-list">
                        {user.badges.map((badge, index) => (
                            <span key={index} className="badge badge-primary">
                                <Award size={14} />
                                {badge}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="profile-tabs">
                <button
                    className={`tab ${activeTab === 'posts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('posts')}
                >
                    <FileText size={18} />
                    Bài viết ({userPosts.length})
                </button>
                <button
                    className={`tab ${activeTab === 'liked' ? 'active' : ''}`}
                    onClick={() => setActiveTab('liked')}
                >
                    <Heart size={18} />
                    Đã thích
                </button>
                <button
                    className={`tab ${activeTab === 'saved' ? 'active' : ''}`}
                    onClick={() => setActiveTab('saved')}
                >
                    <Award size={18} />
                    Đã lưu
                </button>
            </div>

            {/* Tab Content */}
            <div className="profile-content">
                {activeTab === 'posts' && (
                    <div className="posts-list">
                        {userPosts.length > 0 ? (
                            userPosts.map(post => (
                                <PostCard key={post.id} post={post} />
                            ))
                        ) : (
                            <div className="empty-state">
                                <FileText size={64} />
                                <h3>Chưa có bài viết nào</h3>
                                <p>Bạn chưa đăng bài viết nào. Hãy bắt đầu chia sẻ ngay!</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'liked' && (
                    <div className="posts-list">
                        {likedPosts.length > 0 ? (
                            likedPosts.map(post => (
                                <PostCard key={post.id} post={post} />
                            ))
                        ) : (
                            <div className="empty-state">
                                <Heart size={64} />
                                <h3>Chưa có bài viết yêu thích</h3>
                                <p>Các bài viết bạn thích sẽ xuất hiện ở đây</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'saved' && (
                    <div className="empty-state">
                        <Award size={64} />
                        <h3>Chưa có bài viết đã lưu</h3>
                        <p>Các bài viết bạn lưu sẽ xuất hiện ở đây</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
