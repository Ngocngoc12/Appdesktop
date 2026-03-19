import React, { useState, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import PostCard from '../components/PostCard';
import {
    Filter,
    SortAsc,
    Plus,
    Search,
    Grid,
    List
} from 'lucide-react';
import './Forum.css';

const Forum = () => {
    const { category } = useParams();
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('search') || '';

    const { posts, categories, searchPosts, getPostsByCategory } = useForum();

    const [sortBy, setSortBy] = useState('newest');
    const [filterCategory, setFilterCategory] = useState(category || '');
    const [viewMode, setViewMode] = useState('list');
    const [localSearch, setLocalSearch] = useState(searchQuery);

    const currentCategory = categories.find(c => c.id === category);

    const filteredPosts = useMemo(() => {
        let result = posts;

        // Filter by category
        if (category || filterCategory) {
            result = result.filter(post => post.category === (category || filterCategory));
        }

        // Search
        if (searchQuery || localSearch) {
            const query = (searchQuery || localSearch).toLowerCase();
            result = result.filter(post =>
                post.title.toLowerCase().includes(query) ||
                post.content.toLowerCase().includes(query) ||
                post.tags.some(tag => tag.toLowerCase().includes(query))
            );
        }

        // Sort
        switch (sortBy) {
            case 'newest':
                result = [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                result = [...result].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'popular':
                result = [...result].sort((a, b) => (b.views + b.likes * 2) - (a.views + a.likes * 2));
                break;
            case 'most-liked':
                result = [...result].sort((a, b) => b.likes - a.likes);
                break;
            case 'most-commented':
                result = [...result].sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
                break;
            default:
                break;
        }

        // Pinned posts first
        const pinned = result.filter(p => p.isPinned);
        const normal = result.filter(p => !p.isPinned);
        return [...pinned, ...normal];
    }, [posts, category, filterCategory, searchQuery, localSearch, sortBy]);

    return (
        <div className="forum-page">
            {/* Header */}
            <div className="forum-header">
                <div className="forum-title">
                    {currentCategory ? (
                        <>
                            <span className="category-icon-large" style={{ background: currentCategory.color }}>
                                {currentCategory.icon}
                            </span>
                            <div>
                                <h1>{currentCategory.name}</h1>
                                <p>{currentCategory.description}</p>
                            </div>
                        </>
                    ) : (
                        <div>
                            <h1>Diễn đàn</h1>
                            <p>Tất cả các bài viết trong diễn đàn</p>
                        </div>
                    )}
                </div>
                <Link to="/create-post" className="btn btn-primary">
                    <Plus size={18} />
                    Đăng bài mới
                </Link>
            </div>

            {/* Categories Pills (when not in category view) */}
            {!category && (
                <div className="category-pills">
                    <button
                        className={`pill ${!filterCategory ? 'active' : ''}`}
                        onClick={() => setFilterCategory('')}
                    >
                        Tất cả
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className={`pill ${filterCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setFilterCategory(cat.id)}
                            style={{
                                '--pill-color': cat.color,
                                background: filterCategory === cat.id ? cat.color : 'transparent'
                            }}
                        >
                            {cat.icon} {cat.name}
                        </button>
                    ))}
                </div>
            )}

            {/* Filter Bar */}
            <div className="filter-bar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm bài viết..."
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                    />
                </div>

                <div className="filter-actions">
                    <div className="sort-dropdown">
                        <SortAsc size={18} />
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="newest">Mới nhất</option>
                            <option value="oldest">Cũ nhất</option>
                            <option value="popular">Phổ biến nhất</option>
                            <option value="most-liked">Nhiều lượt thích</option>
                            <option value="most-commented">Nhiều bình luận</option>
                        </select>
                    </div>

                    <div className="view-toggle">
                        <button
                            className={viewMode === 'list' ? 'active' : ''}
                            onClick={() => setViewMode('list')}
                        >
                            <List size={18} />
                        </button>
                        <button
                            className={viewMode === 'grid' ? 'active' : ''}
                            onClick={() => setViewMode('grid')}
                        >
                            <Grid size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Results count */}
            <div className="results-info">
                <span>{filteredPosts.length} bài viết</span>
                {(searchQuery || localSearch) && (
                    <span className="search-term">
                        cho "{searchQuery || localSearch}"
                    </span>
                )}
            </div>

            {/* Posts List */}
            <div className={`posts-container ${viewMode}`}>
                {filteredPosts.length > 0 ? (
                    filteredPosts.map(post => (
                        <PostCard key={post.id} post={post} />
                    ))
                ) : (
                    <div className="empty-state">
                        <Search size={64} />
                        <h3>Không tìm thấy bài viết</h3>
                        <p>Hãy thử tìm kiếm với từ khóa khác hoặc đăng bài viết mới</p>
                        <Link to="/create-post" className="btn btn-primary">
                            <Plus size={18} />
                            Đăng bài mới
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Forum;
