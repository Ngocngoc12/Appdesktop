import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
    ArrowLeft,
    MessageCircle,
    Share2,
    Bookmark,
    MoreHorizontal,
    Send,
    Eye,
    Clock,
    Flag,
    Edit,
    Trash2
} from 'lucide-react';
import Reactions from '../components/Reactions';
import './PostDetail.css';

const PostDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { getPostById, categories, addComment, incrementViews, deletePost } = useForum();
    const { user } = useAuth();

    const [post, setPost] = useState(null);
    const [comment, setComment] = useState('');
    const [saved, setSaved] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        const foundPost = getPostById(id);
        if (foundPost) {
            setPost(foundPost);
            incrementViews(id);
        }
    }, [id]);

    const category = post ? categories.find(c => c.id === post.category) : null;

    const getInitials = (name) => {
        return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || 'U';
    };

    const formatTime = (dateString) => {
        try {
            return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: vi });
        } catch {
            return 'Vừa xong';
        }
    };

    const handleSubmitComment = (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const newComment = addComment(id, {
            content: comment,
            author: {
                id: user.id,
                name: user.name,
                avatar: user.avatar
            }
        });

        setPost(prev => ({
            ...prev,
            comments: [...prev.comments, newComment]
        }));
        setComment('');
    };

    const handleDelete = () => {
        if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
            deletePost(id);
            navigate('/forum');
        }
    };

    if (!post) {
        return (
            <div className="post-detail-page">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Đang tải bài viết...</p>
                </div>
            </div>
        );
    }

    const isAuthor = user?.id === post.author.id;

    return (
        <div className="post-detail-page">
            {/* Back Button */}
            <button className="back-btn" onClick={() => navigate(-1)}>
                <ArrowLeft size={20} />
                <span>Quay lại</span>
            </button>

            {/* Post Content */}
            <article className="post-article">
                {/* Post Header */}
                <header className="post-header">
                    {category && (
                        <Link
                            to={`/forum/${category.id}`}
                            className="post-category"
                            style={{ background: `${category.color}15`, color: category.color }}
                        >
                            {category.icon} {category.name}
                        </Link>
                    )}
                    <h1 className="post-title">{post.title}</h1>

                    <div className="post-meta">
                        <Link to={`/profile/${post.author.id}`} className="author-link">
                            <div className="avatar">{getInitials(post.author.name)}</div>
                            <div className="author-info">
                                <span className="author-name">{post.author.name}</span>
                                <span className="post-time">
                                    <Clock size={14} />
                                    {formatTime(post.createdAt)}
                                </span>
                            </div>
                        </Link>

                        <div className="post-stats">
                            <span><Eye size={16} /> {post.views} lượt xem</span>
                        </div>

                        {isAuthor && (
                            <div className="post-menu">
                                <button
                                    className="menu-btn"
                                    onClick={() => setShowMenu(!showMenu)}
                                >
                                    <MoreHorizontal size={20} />
                                </button>
                                {showMenu && (
                                    <div className="menu-dropdown">
                                        <button onClick={() => navigate(`/edit-post/${id}`)}>
                                            <Edit size={16} /> Chỉnh sửa
                                        </button>
                                        <button className="danger" onClick={handleDelete}>
                                            <Trash2 size={16} /> Xóa bài viết
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Post Body */}
                <div className="post-body">
                    <p>{post.content}</p>
                </div>

                {/* Post Tags */}
                {post.tags && post.tags.length > 0 && (
                    <div className="post-tags">
                        {post.tags.map((tag, index) => (
                            <Link key={index} to={`/forum?search=${tag}`} className="tag">
                                #{tag}
                            </Link>
                        ))}
                    </div>
                )}

                {/* Post Actions */}
                <div className="post-actions">
                    <div className="reactions-wrapper">
                        <Reactions postId={post.id} showDetails={true} />
                    </div>
                    <button className="action-btn">
                        <MessageCircle size={20} />
                        <span>{post.comments.length}</span>
                    </button>
                    <button
                        className={`action-btn ${saved ? 'saved' : ''}`}
                        onClick={() => setSaved(!saved)}
                    >
                        <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
                        <span>Lưu</span>
                    </button>
                    <button className="action-btn">
                        <Share2 size={20} />
                        <span>Chia sẻ</span>
                    </button>
                    <button className="action-btn">
                        <Flag size={20} />
                        <span>Báo cáo</span>
                    </button>
                </div>
            </article>

            {/* Comments Section */}
            <section className="comments-section">
                <h2>Bình luận ({post.comments.length})</h2>

                {/* Comment Form */}
                <form className="comment-form" onSubmit={handleSubmitComment}>
                    <div className="avatar">{getInitials(user?.name)}</div>
                    <div className="comment-input-wrapper">
                        <textarea
                            placeholder="Viết bình luận của bạn..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={3}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!comment.trim()}
                        >
                            <Send size={18} />
                            Gửi
                        </button>
                    </div>
                </form>

                {/* Comments List */}
                <div className="comments-list">
                    {post.comments.length > 0 ? (
                        post.comments.map(cmt => (
                            <div key={cmt.id} className="comment-item">
                                <Link to={`/profile/${cmt.author.id}`}>
                                    <div className="avatar">{getInitials(cmt.author.name)}</div>
                                </Link>
                                <div className="comment-content">
                                    <div className="comment-header">
                                        <Link to={`/profile/${cmt.author.id}`} className="comment-author">
                                            {cmt.author.name}
                                        </Link>
                                        <span className="comment-time">{formatTime(cmt.createdAt)}</span>
                                    </div>
                                    <p>{cmt.content}</p>
                                    <div className="comment-actions">
                                        <button><Heart size={14} /> {cmt.likes}</button>
                                        <button>Trả lời</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-comments">
                            <MessageCircle size={48} />
                            <p>Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default PostDetail;
