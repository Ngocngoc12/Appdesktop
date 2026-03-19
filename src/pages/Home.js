import React from 'react';
import { Link } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import {
    TrendingUp,
    Users,
    FileText,
    Award,
    ArrowRight,
    BookOpen,
    MessageSquare,
    Calendar
} from 'lucide-react';
import './Home.css';

const Home = () => {
    const { posts, categories } = useForum();
    const { user } = useAuth();

    // Get trending posts (sorted by views and likes)
    const trendingPosts = [...posts]
        .sort((a, b) => (b.views + b.likes * 2) - (a.views + a.likes * 2))
        .slice(0, 5);

    // Get recent posts
    const recentPosts = [...posts]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    // Stats
    const stats = {
        totalPosts: posts.length,
        totalUsers: 156,
        totalComments: posts.reduce((acc, post) => acc + (post.comments?.length || 0), 0),
        activeToday: 42
    };

    const getInitials = (name) => {
        return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    return (
        <div className="home-page">
            {/* Welcome Section */}
            <section className="welcome-section">
                <div className="welcome-content">
                    <h1>Xin chào, {user?.name}! 👋</h1>
                    <p>Chào mừng bạn đến với Sforum - Nơi kết nối và hỗ trợ học tập sinh viên</p>
                </div>
                <div className="quick-actions">
                    <Link to="/create-post" className="quick-action-btn">
                        <MessageSquare size={24} />
                        <span>Đăng bài mới</span>
                    </Link>
                    <Link to="/study" className="quick-action-btn">
                        <BookOpen size={24} />
                        <span>Học tập</span>
                    </Link>
                    <Link to="/forum" className="quick-action-btn">
                        <Users size={24} />
                        <span>Diễn đàn</span>
                    </Link>
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(37, 99, 235, 0.1)' }}>
                        <FileText size={24} color="#2563eb" />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.totalPosts}</h3>
                        <p>Bài viết</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <Users size={24} color="#10b981" />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.totalUsers}</h3>
                        <p>Thành viên</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                        <MessageSquare size={24} color="#f59e0b" />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.totalComments}</h3>
                        <p>Bình luận</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
                        <TrendingUp size={24} color="#8b5cf6" />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.activeToday}</h3>
                        <p>Hoạt động hôm nay</p>
                    </div>
                </div>
            </section>

            <div className="home-content">
                {/* Main Content */}
                <div className="main-section">
                    {/* Trending Posts */}
                    <div className="section-header">
                        <h2>
                            <TrendingUp size={24} />
                            Bài viết nổi bật
                        </h2>
                        <Link to="/forum" className="see-all-link">
                            Xem tất cả <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="posts-list">
                        {trendingPosts.map(post => (
                            <PostCard key={post.id} post={post} />
                        ))}
                    </div>
                </div>

                {/* Sidebar Content */}
                <div className="sidebar-section">
                    {/* Categories */}
                    <div className="sidebar-card">
                        <h3>Danh mục phổ biến</h3>
                        <div className="category-list">
                            {categories.slice(0, 6).map(category => (
                                <Link
                                    key={category.id}
                                    to={`/forum/${category.id}`}
                                    className="category-item"
                                >
                                    <span
                                        className="category-icon"
                                        style={{ background: `${category.color}20`, color: category.color }}
                                    >
                                        {category.icon}
                                    </span>
                                    <span className="category-name">{category.name}</span>
                                    <span className="category-count">
                                        {posts.filter(p => p.category === category.id).length}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Top Contributors */}
                    <div className="sidebar-card">
                        <h3>Thành viên tích cực</h3>
                        <div className="contributor-list">
                            <div className="contributor-item">
                                <div className="avatar avatar-sm">NV</div>
                                <div className="contributor-info">
                                    <span className="contributor-name">Nguyễn Văn A</span>
                                    <span className="contributor-points">150 điểm</span>
                                </div>
                                <Award size={18} color="#f59e0b" />
                            </div>
                            <div className="contributor-item">
                                <div className="avatar avatar-sm">TB</div>
                                <div className="contributor-info">
                                    <span className="contributor-name">Trần Văn B</span>
                                    <span className="contributor-points">120 điểm</span>
                                </div>
                            </div>
                            <div className="contributor-item">
                                <div className="avatar avatar-sm">LC</div>
                                <div className="contributor-info">
                                    <span className="contributor-name">Lê Thị C</span>
                                    <span className="contributor-points">98 điểm</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Events */}
                    <div className="sidebar-card">
                        <h3>Sự kiện sắp tới</h3>
                        <div className="event-list">
                            <div className="event-item">
                                <div className="event-date">
                                    <span className="day">15</span>
                                    <span className="month">Th12</span>
                                </div>
                                <div className="event-info">
                                    <span className="event-title">Workshop: React Basics</span>
                                    <span className="event-time">14:00 - 17:00</span>
                                </div>
                            </div>
                            <div className="event-item">
                                <div className="event-date">
                                    <span className="day">20</span>
                                    <span className="month">Th12</span>
                                </div>
                                <div className="event-info">
                                    <span className="event-title">Cuộc thi lập trình</span>
                                    <span className="event-time">08:00 - 12:00</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
