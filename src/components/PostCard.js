import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, MessageCircle, Clock, Pin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useForum } from '../context/ForumContext';
import Reactions from './Reactions';
import './PostCard.css';

const PostCard = ({ post }) => {
    const { categories } = useForum();
    const category = categories.find(c => c.id === post.category);

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const formatTime = (dateString) => {
        try {
            return formatDistanceToNow(new Date(dateString), {
                addSuffix: true,
                locale: vi
            });
        } catch {
            return 'Vừa xong';
        }
    };

    return (
        <Link to={`/post/${post.id}`} className="post-card">
            {post.isPinned && (
                <div className="pinned-badge">
                    <Pin size={14} />
                    <span>Ghim</span>
                </div>
            )}

            <div className="post-card-header">
                <div className="post-author">
                    <div className="avatar avatar-sm">
                        {getInitials(post.author.name)}
                    </div>
                    <div className="author-info">
                        <span className="author-name">{post.author.name}</span>
                        <span className="post-time">
                            <Clock size={12} />
                            {formatTime(post.createdAt)}
                        </span>
                    </div>
                </div>
                {category && (
                    <span
                        className="category-badge"
                        style={{
                            background: `${category.color}15`,
                            color: category.color
                        }}
                    >
                        {category.icon} {category.name}
                    </span>
                )}
            </div>

            <div className="post-card-body">
                <h3 className="post-title">{post.title}</h3>
                <p className="post-excerpt">
                    {post.content.length > 150
                        ? post.content.substring(0, 150) + '...'
                        : post.content}
                </p>
            </div>

            {post.tags && post.tags.length > 0 && (
                <div className="post-tags">
                    {post.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="tag">#{tag}</span>
                    ))}
                </div>
            )}

            <div className="post-card-footer">
                <div className="post-stats">
                    <span className="stat">
                        <Eye size={16} />
                        {post.views}
                    </span>
                    <span className="stat">
                        <MessageCircle size={16} />
                        {post.comments?.length || post.commentCount || 0}
                    </span>
                </div>
                <div className="post-reactions" onClick={(e) => e.preventDefault()}>
                    <Reactions postId={post.id} />
                </div>
            </div>
        </Link>
    );
};

export default PostCard;
