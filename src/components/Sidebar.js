import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import {
    Home,
    MessageSquare,
    BookOpen,
    Users,
    FileText,
    Calendar,
    TrendingUp,
    Award,
    HelpCircle,
    Video,
    LayoutGrid
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
    const { categories } = useForum();
    const location = useLocation();

    const mainMenuItems = [
        { path: '/', icon: Home, label: 'Trang chủ' },
        { path: '/forum', icon: MessageSquare, label: 'Diễn đàn' },
        { path: '/study', icon: BookOpen, label: 'Học tập' },
        { path: '/study-rooms', icon: LayoutGrid, label: 'Phòng học nhóm' },
        { path: '/video-call', icon: Video, label: 'Video Call' },
        { path: '/messages', icon: Users, label: 'Tin nhắn' }
    ];

    return (
        <aside className="sidebar">
            <nav className="sidebar-nav">
                <div className="nav-section">
                    <h3 className="nav-section-title">Menu chính</h3>
                    {mainMenuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `nav-item ${isActive && location.pathname === item.path ? 'active' : ''}`
                            }
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </div>

                <div className="nav-section">
                    <h3 className="nav-section-title">Danh mục</h3>
                    {categories.map((category) => (
                        <NavLink
                            key={category.id}
                            to={`/forum/${category.id}`}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            <span className="category-icon" style={{ background: category.color }}>
                                {category.icon}
                            </span>
                            <span>{category.name}</span>
                        </NavLink>
                    ))}
                </div>

                <div className="nav-section">
                    <h3 className="nav-section-title">Khám phá</h3>
                    <NavLink to="/trending" className="nav-item">
                        <TrendingUp size={20} />
                        <span>Xu hướng</span>
                    </NavLink>
                    <NavLink to="/leaderboard" className="nav-item">
                        <Award size={20} />
                        <span>Bảng xếp hạng</span>
                    </NavLink>
                    <NavLink to="/help" className="nav-item">
                        <HelpCircle size={20} />
                        <span>Trợ giúp</span>
                    </NavLink>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="app-info">
                    <p>Sforum v1.0.0</p>
                    <p>© 2024 Sforum Team</p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
