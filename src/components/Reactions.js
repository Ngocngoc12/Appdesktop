import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import db from '../services/database';
import './Reactions.css';

const REACTION_TYPES = [
    { type: 'like', emoji: '👍', label: 'Thích', color: '#2563eb' },
    { type: 'love', emoji: '❤️', label: 'Yêu thích', color: '#ec4899' },
    { type: 'haha', emoji: '😂', label: 'Haha', color: '#f59e0b' },
    { type: 'wow', emoji: '😮', label: 'Wow', color: '#f59e0b' },
    { type: 'sad', emoji: '😢', label: 'Buồn', color: '#f59e0b' },
    { type: 'angry', emoji: '😡', label: 'Phẫn nộ', color: '#ef4444' }
];

const Reactions = ({ postId, onReactionChange }) => {
    const { user } = useAuth();
    const [showPicker, setShowPicker] = useState(false);
    const [userReaction, setUserReaction] = useState(null);
    const [reactionCounts, setReactionCounts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const pickerRef = useRef(null);
    const buttonRef = useRef(null);
    const hideTimeout = useRef(null);

    useEffect(() => {
        loadReactions();
    }, [postId, user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target) &&
                buttonRef.current && !buttonRef.current.contains(event.target)) {
                setShowPicker(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const loadReactions = async () => {
        try {
            const counts = await db.getReactionCounts(postId);
            setReactionCounts(counts);

            if (user) {
                const reaction = await db.getUserReaction(postId, user.id);
                setUserReaction(reaction?.type || null);
            }
        } catch (error) {
            console.error('Error loading reactions:', error);
        }
    };

    const handleReaction = async (type) => {
        if (!user) {
            alert('Vui lòng đăng nhập để thực hiện thao tác này!');
            return;
        }

        setIsLoading(true);
        setShowPicker(false);

        try {
            if (userReaction === type) {
                // Remove reaction
                await db.removeReaction(postId, user.id);
                setUserReaction(null);
            } else {
                // Add/change reaction
                await db.addReaction({
                    postId,
                    userId: user.id,
                    type
                });
                setUserReaction(type);
            }

            // Reload counts
            const counts = await db.getReactionCounts(postId);
            setReactionCounts(counts);

            if (onReactionChange) {
                onReactionChange(counts);
            }
        } catch (error) {
            console.error('Error updating reaction:', error);
        }

        setIsLoading(false);
    };

    const handleMouseEnter = () => {
        if (hideTimeout.current) {
            clearTimeout(hideTimeout.current);
        }
        setShowPicker(true);
    };

    const handleMouseLeave = () => {
        hideTimeout.current = setTimeout(() => {
            setShowPicker(false);
        }, 500);
    };

    const getTotalReactions = () => {
        return reactionCounts.reduce((sum, r) => sum + (r.count || 0), 0);
    };

    const getTopReactions = () => {
        return reactionCounts
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(r => REACTION_TYPES.find(t => t.type === r.type));
    };

    const getCurrentReactionData = () => {
        return REACTION_TYPES.find(r => r.type === userReaction);
    };

    const currentReaction = getCurrentReactionData();
    const topReactions = getTopReactions();
    const totalCount = getTotalReactions();

    return (
        <div className="reactions-container">
            {/* Reaction Summary */}
            {totalCount > 0 && (
                <div className="reaction-summary">
                    <div className="reaction-icons">
                        {topReactions.map((r, i) => r && (
                            <span key={r.type} className="reaction-icon" style={{ zIndex: 3 - i }}>
                                {r.emoji}
                            </span>
                        ))}
                    </div>
                    <span className="reaction-count">{totalCount}</span>
                </div>
            )}

            {/* Reaction Button */}
            <div
                className="reaction-button-wrapper"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                <button
                    ref={buttonRef}
                    className={`reaction-button ${userReaction ? 'reacted' : ''}`}
                    onClick={() => handleReaction('like')}
                    disabled={isLoading}
                    style={currentReaction ? { color: currentReaction.color } : {}}
                >
                    <span className="reaction-emoji">
                        {currentReaction ? currentReaction.emoji : '👍'}
                    </span>
                    <span className="reaction-label">
                        {currentReaction ? currentReaction.label : 'Thích'}
                    </span>
                </button>

                {/* Reaction Picker */}
                {showPicker && (
                    <div
                        ref={pickerRef}
                        className="reaction-picker"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        {REACTION_TYPES.map((reaction) => (
                            <button
                                key={reaction.type}
                                className={`reaction-option ${userReaction === reaction.type ? 'selected' : ''}`}
                                onClick={() => handleReaction(reaction.type)}
                                title={reaction.label}
                            >
                                <span className="option-emoji">{reaction.emoji}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reactions;
