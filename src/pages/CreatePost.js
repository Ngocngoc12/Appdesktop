import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import { useAuth } from '../context/AuthContext';
import {
    ArrowLeft,
    Image,
    Link as LinkIcon,
    Hash,
    X,
    Send
} from 'lucide-react';
import './CreatePost.css';

const CreatePost = () => {
    const navigate = useNavigate();
    const { categories, createPost } = useForum();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: '',
        tags: []
    });
    const [tagInput, setTagInput] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleAddTag = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const tag = tagInput.trim().replace(/,/g, '');
            if (tag && !formData.tags.includes(tag) && formData.tags.length < 5) {
                setFormData(prev => ({
                    ...prev,
                    tags: [...prev.tags, tag]
                }));
                setTagInput('');
            }
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) {
            newErrors.title = 'Vui lòng nhập tiêu đề bài viết';
        } else if (formData.title.length < 10) {
            newErrors.title = 'Tiêu đề phải có ít nhất 10 ký tự';
        }
        if (!formData.content.trim()) {
            newErrors.content = 'Vui lòng nhập nội dung bài viết';
        } else if (formData.content.length < 20) {
            newErrors.content = 'Nội dung phải có ít nhất 20 ký tự';
        }
        if (!formData.category) {
            newErrors.category = 'Vui lòng chọn danh mục';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        try {
            const newPost = createPost({
                title: formData.title,
                content: formData.content,
                category: formData.category,
                tags: formData.tags,
                author: {
                    id: user.id,
                    name: user.name,
                    avatar: user.avatar
                }
            });
            navigate(`/post/${newPost.id}`);
        } catch (error) {
            console.error('Error creating post:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="create-post-page">
            <button className="back-btn" onClick={() => navigate(-1)}>
                <ArrowLeft size={20} />
                <span>Quay lại</span>
            </button>

            <div className="create-post-container">
                <div className="create-post-header">
                    <h1>Tạo bài viết mới</h1>
                    <p>Chia sẻ kiến thức, đặt câu hỏi hoặc thảo luận với cộng đồng</p>
                </div>

                <form className="create-post-form" onSubmit={handleSubmit}>
                    {/* Category Selection */}
                    <div className="form-group">
                        <label>Danh mục <span className="required">*</span></label>
                        <div className="category-grid">
                            {categories.map(cat => (
                                <label
                                    key={cat.id}
                                    className={`category-option ${formData.category === cat.id ? 'selected' : ''}`}
                                    style={{ '--cat-color': cat.color }}
                                >
                                    <input
                                        type="radio"
                                        name="category"
                                        value={cat.id}
                                        checked={formData.category === cat.id}
                                        onChange={handleChange}
                                    />
                                    <span className="cat-icon">{cat.icon}</span>
                                    <span className="cat-name">{cat.name}</span>
                                </label>
                            ))}
                        </div>
                        {errors.category && <span className="error-text">{errors.category}</span>}
                    </div>

                    {/* Title */}
                    <div className="form-group">
                        <label htmlFor="title">Tiêu đề <span className="required">*</span></label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            className={`form-control ${errors.title ? 'error' : ''}`}
                            placeholder="Nhập tiêu đề bài viết của bạn..."
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={200}
                        />
                        <div className="input-info">
                            <span className="char-count">{formData.title.length}/200</span>
                            {errors.title && <span className="error-text">{errors.title}</span>}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="form-group">
                        <label htmlFor="content">Nội dung <span className="required">*</span></label>
                        <div className="editor-toolbar">
                            <button type="button" title="Thêm hình ảnh">
                                <Image size={18} />
                            </button>
                            <button type="button" title="Thêm liên kết">
                                <LinkIcon size={18} />
                            </button>
                        </div>
                        <textarea
                            id="content"
                            name="content"
                            className={`form-control ${errors.content ? 'error' : ''}`}
                            placeholder="Viết nội dung bài viết của bạn..."
                            value={formData.content}
                            onChange={handleChange}
                            rows={10}
                        />
                        {errors.content && <span className="error-text">{errors.content}</span>}
                    </div>

                    {/* Tags */}
                    <div className="form-group">
                        <label>Tags (tối đa 5)</label>
                        <div className="tags-input-container">
                            <Hash size={18} className="tags-icon" />
                            <div className="tags-list">
                                {formData.tags.map((tag, index) => (
                                    <span key={index} className="tag-item">
                                        {tag}
                                        <button type="button" onClick={() => handleRemoveTag(tag)}>
                                            <X size={14} />
                                        </button>
                                    </span>
                                ))}
                                {formData.tags.length < 5 && (
                                    <input
                                        type="text"
                                        placeholder={formData.tags.length === 0 ? "Thêm tags..." : ""}
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        onKeyDown={handleAddTag}
                                    />
                                )}
                            </div>
                        </div>
                        <span className="input-hint">Nhấn Enter hoặc dấu phẩy để thêm tag</span>
                    </div>

                    {/* Submit */}
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => navigate(-1)}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="spinner" style={{ width: 18, height: 18 }}></div>
                                    Đang đăng...
                                </>
                            ) : (
                                <>
                                    <Send size={18} />
                                    Đăng bài
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePost;
