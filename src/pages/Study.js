import React, { useState } from 'react';
import {
    BookOpen,
    FileText,
    Video,
    Download,
    Search,
    Filter,
    Star,
    Clock,
    Eye,
    ExternalLink
} from 'lucide-react';
import './Study.css';

const Study = () => {
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const categories = [
        { id: 'all', name: 'Tất cả', icon: '📚' },
        { id: 'documents', name: 'Tài liệu', icon: '📄' },
        { id: 'videos', name: 'Video', icon: '🎬' },
        { id: 'exercises', name: 'Bài tập', icon: '✏️' },
        { id: 'exams', name: 'Đề thi', icon: '📝' }
    ];

    const resources = [
        {
            id: 1,
            title: 'Giáo trình Cấu trúc dữ liệu và Giải thuật',
            type: 'documents',
            subject: 'Cấu trúc dữ liệu',
            author: 'TS. Nguyễn Văn A',
            downloads: 1234,
            rating: 4.8,
            date: '2024-10-15'
        },
        {
            id: 2,
            title: 'Video bài giảng: Lập trình hướng đối tượng với Java',
            type: 'videos',
            subject: 'Lập trình Java',
            author: 'ThS. Trần Văn B',
            views: 5678,
            rating: 4.5,
            date: '2024-11-01'
        },
        {
            id: 3,
            title: 'Bài tập thực hành: Cơ sở dữ liệu SQL',
            type: 'exercises',
            subject: 'Cơ sở dữ liệu',
            author: 'TS. Lê Thị C',
            downloads: 890,
            rating: 4.6,
            date: '2024-11-10'
        },
        {
            id: 4,
            title: 'Đề thi cuối kỳ: Mạng máy tính (2023)',
            type: 'exams',
            subject: 'Mạng máy tính',
            author: 'Khoa CNTT',
            downloads: 2345,
            rating: 4.9,
            date: '2024-09-20'
        },
        {
            id: 5,
            title: 'Slide bài giảng: Trí tuệ nhân tạo',
            type: 'documents',
            subject: 'Trí tuệ nhân tạo',
            author: 'PGS.TS. Phạm Văn D',
            downloads: 1567,
            rating: 4.7,
            date: '2024-11-20'
        },
        {
            id: 6,
            title: 'Video hướng dẫn: Machine Learning cơ bản',
            type: 'videos',
            subject: 'Machine Learning',
            author: 'ThS. Hoàng Văn E',
            views: 3456,
            rating: 4.8,
            date: '2024-11-25'
        }
    ];

    const filteredResources = resources.filter(resource => {
        const matchesCategory = activeCategory === 'all' || resource.type === activeCategory;
        const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            resource.subject.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const getTypeIcon = (type) => {
        switch (type) {
            case 'documents': return <FileText size={20} />;
            case 'videos': return <Video size={20} />;
            case 'exercises': return <BookOpen size={20} />;
            case 'exams': return <FileText size={20} />;
            default: return <FileText size={20} />;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'documents': return '#2563eb';
            case 'videos': return '#ef4444';
            case 'exercises': return '#10b981';
            case 'exams': return '#f59e0b';
            default: return '#6b7280';
        }
    };

    return (
        <div className="study-page">
            <div className="study-header">
                <div>
                    <h1>📚 Tài liệu học tập</h1>
                    <p>Kho tài liệu phong phú hỗ trợ việc học của bạn</p>
                </div>
                <button className="btn btn-primary">
                    <FileText size={18} />
                    Đóng góp tài liệu
                </button>
            </div>

            {/* Search and Filter */}
            <div className="study-toolbar">
                <div className="search-box">
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm tài liệu, môn học..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="category-tabs">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat.id)}
                        >
                            <span>{cat.icon}</span>
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="study-stats">
                <div className="stat-box">
                    <span className="stat-number">1,234</span>
                    <span className="stat-label">Tài liệu</span>
                </div>
                <div className="stat-box">
                    <span className="stat-number">567</span>
                    <span className="stat-label">Video</span>
                </div>
                <div className="stat-box">
                    <span className="stat-number">89</span>
                    <span className="stat-label">Môn học</span>
                </div>
                <div className="stat-box">
                    <span className="stat-number">15,678</span>
                    <span className="stat-label">Lượt tải</span>
                </div>
            </div>

            {/* Resources Grid */}
            <div className="resources-grid">
                {filteredResources.map(resource => (
                    <div key={resource.id} className="resource-card">
                        <div
                            className="resource-icon"
                            style={{ background: `${getTypeColor(resource.type)}15`, color: getTypeColor(resource.type) }}
                        >
                            {getTypeIcon(resource.type)}
                        </div>

                        <div className="resource-content">
                            <h3>{resource.title}</h3>
                            <p className="resource-subject">{resource.subject}</p>
                            <p className="resource-author">{resource.author}</p>

                            <div className="resource-meta">
                                <span className="rating">
                                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                                    {resource.rating}
                                </span>
                                <span>
                                    {resource.views ? (
                                        <><Eye size={14} /> {resource.views.toLocaleString()}</>
                                    ) : (
                                        <><Download size={14} /> {resource.downloads.toLocaleString()}</>
                                    )}
                                </span>
                                <span>
                                    <Clock size={14} />
                                    {new Date(resource.date).toLocaleDateString('vi-VN')}
                                </span>
                            </div>
                        </div>

                        <div className="resource-actions">
                            <button className="btn btn-secondary">
                                <Eye size={16} />
                                Xem
                            </button>
                            <button className="btn btn-primary">
                                <Download size={16} />
                                Tải về
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredResources.length === 0 && (
                <div className="empty-state">
                    <Search size={64} />
                    <h3>Không tìm thấy tài liệu</h3>
                    <p>Hãy thử tìm kiếm với từ khóa khác</p>
                </div>
            )}
        </div>
    );
};

export default Study;
