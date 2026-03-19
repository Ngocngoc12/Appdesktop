import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForum } from '../context/ForumContext';
import { Search, Bell, MessageCircle, Plus, LogOut, User, Settings } from 'lucide-react';
import './Header.css';

const Header = () => {
    const { user, logout } = useAuth();
    const { searchPosts } = useForum();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/forum?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <header className="header">
            <div className="header-left">
                <Link to="/" className="logo">
                    <span className="logo-icon">📚</span>
                    <span className="logo-text">Sforum</span>
                </Link>
            </div>

            <div className="header-center">
                <form className="search-form" onSubmit={handleSearch}>
                    <Search size={20} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm bài viết, tài liệu..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </form>
            </div>

            <div className="header-right">
                <Link to="/create-post" className="btn btn-primary create-post-btn">
                    <Plus size={18} />
                    <span>Đăng bài</span>
                </Link>

                <button
                    className="header-icon-btn"
                    onClick={() => setShowNotifications(!showNotifications)}
                >
                    <Bell size={22} />
                    <span className="notification-badge">3</span>
                </button>

                {showNotifications && (
                    <div className="dropdown notifications-dropdown">
                        <h4>Thông báo</h4>
                        <div className="notification-item">
                            <p>Có người bình luận bài viết của bạn</p>
                            <span>5 phút trước</span>
                        </div>
                        <div className="notification-item">
                            <p>Bài viết của bạn nhận được 10 lượt thích</p>
                            <span>1 giờ trước</span>
                        </div>
                        <div className="notification-item">
                            <p>Có tài liệu mới trong nhóm học của bạn</p>
                            <span>2 giờ trước</span>
                        </div>
                    </div>
                )}

                <Link to="/messages" className="header-icon-btn">
                    <MessageCircle size={22} />
                    <span className="notification-badge">2</span>
                </Link>

                <div className="user-menu-container">
                    <button
                        className="user-avatar-btn"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                        {user?.avatar ? (
                            <img src={user.avatar} alt={user.name} className="avatar" />
                        ) : (
                            <div className="avatar">{getInitials(user?.name || 'U')}</div>
                        )}
                    </button>

                    {showUserMenu && (
                        <div className="dropdown user-dropdown">
                            <div className="dropdown-header">
                                <div className="avatar">{getInitials(user?.name || 'U')}</div>
                                <div>
                                    <strong>{user?.name}</strong>
                                    <span>{user?.email}</span>
                                </div>
                            </div>
                            <div className="dropdown-divider"></div>
                            <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                                <User size={18} />
                                <span>Trang cá nhân</span>
                            </Link>
                            <Link to="/settings" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                                <Settings size={18} />
                                <span>Cài đặt</span>
                            </Link>
                            <div className="dropdown-divider"></div>
                            <button className="dropdown-item logout-btn" onClick={handleLogout}>
                                <LogOut size={18} />
                                <span>Đăng xuất</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
