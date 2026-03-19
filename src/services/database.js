// Database Service - handles both Electron IPC and localStorage fallback

const isElectron = () => {
    return window.electronAPI !== undefined;
};

// Generate unique ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// localStorage fallback for development/web
const localStorageDB = {
    // Users
    getUser: (id) => {
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        return users.find(u => u.id === id);
    },
    getUserByEmail: (email) => {
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        return users.find(u => u.email === email);
    },
    createUser: (user) => {
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        users.push(user);
        localStorage.setItem('sforum_users', JSON.stringify(users));
        return user;
    },
    updateUser: (id, updates) => {
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            localStorage.setItem('sforum_users', JSON.stringify(users));
        }
        return users[index];
    },
    getAllUsers: () => {
        return JSON.parse(localStorage.getItem('sforum_users') || '[]');
    },

    // Posts
    getAllPosts: () => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        const comments = JSON.parse(localStorage.getItem('sforum_comments') || '[]');

        return posts.map(post => {
            const author = users.find(u => u.id === post.authorId) || { name: 'Unknown' };
            const postReactions = reactions.filter(r => r.postId === post.id);
            const postComments = comments.filter(c => c.postId === post.id);
            return {
                ...post,
                authorName: author.name,
                authorAvatar: author.avatar,
                reactionCount: postReactions.length,
                commentCount: postComments.length
            };
        }).sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    },
    getPost: (id) => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        const comments = JSON.parse(localStorage.getItem('sforum_comments') || '[]');

        const post = posts.find(p => p.id === id);
        if (!post) return null;

        const author = users.find(u => u.id === post.authorId) || { name: 'Unknown' };
        const postReactions = reactions.filter(r => r.postId === id);
        const postComments = comments.filter(c => c.postId === id).map(c => {
            const commentAuthor = users.find(u => u.id === c.authorId) || { name: 'Unknown' };
            return { ...c, authorName: commentAuthor.name, authorAvatar: commentAuthor.avatar };
        });

        // Group reactions by type
        const reactionCounts = {};
        postReactions.forEach(r => {
            reactionCounts[r.type] = (reactionCounts[r.type] || 0) + 1;
        });

        return {
            ...post,
            authorName: author.name,
            authorAvatar: author.avatar,
            authorFaculty: author.faculty,
            comments: postComments,
            reactions: Object.entries(reactionCounts).map(([type, count]) => ({ type, count }))
        };
    },
    getPostsByCategory: (category) => {
        const allPosts = localStorageDB.getAllPosts();
        return allPosts.filter(p => p.category === category);
    },
    createPost: (post) => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const newPost = {
            ...post,
            id: post.id || generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            views: 0,
            isPinned: 0
        };
        posts.unshift(newPost);
        localStorage.setItem('sforum_posts', JSON.stringify(posts));
        return newPost;
    },
    updatePost: (id, updates) => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const index = posts.findIndex(p => p.id === id);
        if (index !== -1) {
            posts[index] = { ...posts[index], ...updates, updatedAt: new Date().toISOString() };
            localStorage.setItem('sforum_posts', JSON.stringify(posts));
        }
        return posts[index];
    },
    deletePost: (id) => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const filtered = posts.filter(p => p.id !== id);
        localStorage.setItem('sforum_posts', JSON.stringify(filtered));
        // Also delete related comments and reactions
        const comments = JSON.parse(localStorage.getItem('sforum_comments') || '[]');
        localStorage.setItem('sforum_comments', JSON.stringify(comments.filter(c => c.postId !== id)));
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        localStorage.setItem('sforum_reactions', JSON.stringify(reactions.filter(r => r.postId !== id)));
    },
    incrementViews: (id) => {
        const posts = JSON.parse(localStorage.getItem('sforum_posts') || '[]');
        const index = posts.findIndex(p => p.id === id);
        if (index !== -1) {
            posts[index].views = (posts[index].views || 0) + 1;
            localStorage.setItem('sforum_posts', JSON.stringify(posts));
        }
    },

    // Comments
    addComment: (comment) => {
        const comments = JSON.parse(localStorage.getItem('sforum_comments') || '[]');
        const newComment = {
            ...comment,
            id: comment.id || generateId(),
            createdAt: new Date().toISOString()
        };
        comments.push(newComment);
        localStorage.setItem('sforum_comments', JSON.stringify(comments));
        return newComment;
    },
    deleteComment: (id) => {
        const comments = JSON.parse(localStorage.getItem('sforum_comments') || '[]');
        localStorage.setItem('sforum_comments', JSON.stringify(comments.filter(c => c.id !== id)));
    },

    // Reactions
    getReactions: (postId) => {
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        return reactions.filter(r => r.postId === postId).map(r => ({
            ...r,
            userName: users.find(u => u.id === r.userId)?.name || 'Unknown'
        }));
    },
    getUserReaction: (postId, userId) => {
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        return reactions.find(r => r.postId === postId && r.userId === userId);
    },
    addReaction: (reaction) => {
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        // Remove existing reaction from this user on this post
        const filtered = reactions.filter(r => !(r.postId === reaction.postId && r.userId === reaction.userId));
        const newReaction = {
            ...reaction,
            id: reaction.id || generateId(),
            createdAt: new Date().toISOString()
        };
        filtered.push(newReaction);
        localStorage.setItem('sforum_reactions', JSON.stringify(filtered));
        return newReaction;
    },
    removeReaction: (postId, userId) => {
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        localStorage.setItem('sforum_reactions', JSON.stringify(
            reactions.filter(r => !(r.postId === postId && r.userId === userId))
        ));
    },
    getReactionCounts: (postId) => {
        const reactions = JSON.parse(localStorage.getItem('sforum_reactions') || '[]');
        const postReactions = reactions.filter(r => r.postId === postId);
        const counts = {};
        postReactions.forEach(r => {
            counts[r.type] = (counts[r.type] || 0) + 1;
        });
        return Object.entries(counts).map(([type, count]) => ({ type, count }));
    },

    // Messages
    getConversations: (userId) => {
        const messages = JSON.parse(localStorage.getItem('sforum_messages') || '[]');
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        const partnerIds = new Set();
        messages.forEach(m => {
            if (m.senderId === userId) partnerIds.add(m.receiverId);
            if (m.receiverId === userId) partnerIds.add(m.senderId);
        });

        return Array.from(partnerIds).map(partnerId => {
            const partner = users.find(u => u.id === partnerId) || { name: 'Unknown' };
            const convMessages = messages.filter(m =>
                (m.senderId === userId && m.receiverId === partnerId) ||
                (m.senderId === partnerId && m.receiverId === userId)
            ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            return {
                partnerId,
                partnerName: partner.name,
                partnerAvatar: partner.avatar,
                lastMessage: convMessages[0]?.content,
                lastMessageTime: convMessages[0]?.createdAt
            };
        });
    },
    getMessages: (u1, u2) => {
        const messages = JSON.parse(localStorage.getItem('sforum_messages') || '[]');
        const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
        return messages.filter(m =>
            (m.senderId === u1 && m.receiverId === u2) ||
            (m.senderId === u2 && m.receiverId === u1)
        ).map(m => ({
            ...m,
            senderName: users.find(u => u.id === m.senderId)?.name || 'Unknown'
        })).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    },
    sendMessage: (msg) => {
        const messages = JSON.parse(localStorage.getItem('sforum_messages') || '[]');
        const newMsg = {
            ...msg,
            id: msg.id || generateId(),
            createdAt: new Date().toISOString(),
            isRead: 0
        };
        messages.push(newMsg);
        localStorage.setItem('sforum_messages', JSON.stringify(messages));
        return newMsg;
    },

    // Search
    searchPosts: (query) => {
        const allPosts = localStorageDB.getAllPosts();
        const lowerQuery = query.toLowerCase();
        return allPosts.filter(p =>
            p.title.toLowerCase().includes(lowerQuery) ||
            p.content.toLowerCase().includes(lowerQuery) ||
            (p.tags && JSON.parse(p.tags || '[]').some(t => t.toLowerCase().includes(lowerQuery)))
        );
    },

    // Settings
    getSetting: (key) => localStorage.getItem(`sforum_setting_${key}`),
    setSetting: (key, value) => localStorage.setItem(`sforum_setting_${key}`, value)
};

// Initialize demo data if not exists
export const initializeDemoData = () => {
    if (!localStorage.getItem('sforum_initialized')) {
        // Demo users
        const users = [
            { id: 'demo-1', name: 'Nguyễn Văn A', email: 'demo@sforum.edu.vn', password: 'demo123', studentId: 'SV20210001', faculty: 'Công nghệ thông tin', points: 1520, badges: JSON.stringify(['Thành viên tích cực']) },
            { id: 'user-1', name: 'Trần Văn Bình', email: 'binh@sforum.edu.vn', password: '123456', studentId: 'SV20210045', faculty: 'Công nghệ thông tin', points: 1250 },
            { id: 'user-2', name: 'Lê Thị Cẩm', email: 'cam@sforum.edu.vn', password: '123456', studentId: 'SV20210089', faculty: 'Khoa học máy tính', points: 980 },
            { id: 'user-3', name: 'Phạm Văn Đức', email: 'duc@sforum.edu.vn', password: '123456', studentId: 'SV20210123', faculty: 'Công nghệ thông tin', points: 2100 },
            { id: 'user-4', name: 'Hoàng Thị Oanh', email: 'oanh@sforum.edu.vn', password: '123456', studentId: 'SV20210156', faculty: 'Kỹ thuật phần mềm', points: 760 },
        ];
        localStorage.setItem('sforum_users', JSON.stringify(users));

        // Demo posts
        const posts = [
            { id: 'post-1', title: '🔥 [HOT] Làm thế nào để học lập trình hiệu quả?', content: 'Mình là sinh viên năm 4 ngành CNTT...', category: 'hoc-tap', authorId: 'user-1', views: 1562, isPinned: 1, tags: JSON.stringify(['lập trình', 'học tập']), createdAt: new Date(Date.now() - 3600000).toISOString() },
            { id: 'post-2', title: '📚 [Tài liệu] Tổng hợp tài liệu CTDL & Giải thuật', content: 'Xin chào các bạn! Mình đã tổng hợp...', category: 'tai-lieu', authorId: 'user-3', views: 3428, isPinned: 1, tags: JSON.stringify(['tài liệu', 'CTDL']), createdAt: new Date(Date.now() - 86400000).toISOString() },
            { id: 'post-3', title: '👥 [Tìm nhóm] Cần 2-3 bạn làm đồ án CNPM', content: 'Nhóm mình đang cần thêm...', category: 'nhom-hoc', authorId: 'user-4', views: 892, isPinned: 0, tags: JSON.stringify(['tìm nhóm', 'đồ án']), createdAt: new Date(Date.now() - 172800000).toISOString() },
            { id: 'post-4', title: '❓ [Hỏi đáp] Giúp mình bài Xác suất thống kê', content: 'Các bạn ơi giúp mình bài này...', category: 'hoi-dap', authorId: 'user-2', views: 156, isPinned: 0, tags: JSON.stringify(['toán', 'xác suất']), createdAt: new Date(Date.now() - 7200000).toISOString() },
            { id: 'post-5', title: '🎉 [Sự kiện] Hackathon 2024 - 50 triệu!', content: 'HACKATHON SINH VIÊN CNTT 2024...', category: 'su-kien', authorId: 'user-1', views: 4521, isPinned: 1, tags: JSON.stringify(['hackathon', 'sự kiện']), createdAt: new Date(Date.now() - 43200000).toISOString() },
        ];
        localStorage.setItem('sforum_posts', JSON.stringify(posts));

        // Demo reactions
        const reactions = [
            { id: 'r1', postId: 'post-1', userId: 'demo-1', type: 'like' },
            { id: 'r2', postId: 'post-1', userId: 'user-2', type: 'love' },
            { id: 'r3', postId: 'post-2', userId: 'demo-1', type: 'love' },
            { id: 'r4', postId: 'post-5', userId: 'user-2', type: 'wow' },
        ];
        localStorage.setItem('sforum_reactions', JSON.stringify(reactions));

        // Demo comments
        const comments = [
            { id: 'c1', postId: 'post-1', authorId: 'user-2', content: 'Cảm ơn bạn nhiều! 🙏', createdAt: new Date(Date.now() - 1800000).toISOString() },
            { id: 'c2', postId: 'post-1', authorId: 'user-3', content: 'Bài viết rất hữu ích!', createdAt: new Date(Date.now() - 900000).toISOString() },
        ];
        localStorage.setItem('sforum_comments', JSON.stringify(comments));

        localStorage.setItem('sforum_initialized', 'true');
    }
};

// Database API - auto selects Electron IPC or localStorage
const db = {
    // Users
    getUser: async (id) => isElectron() ? await window.electronAPI.getUser(id) : localStorageDB.getUser(id),
    getUserByEmail: async (email) => isElectron() ? await window.electronAPI.getUserByEmail(email) : localStorageDB.getUserByEmail(email),
    createUser: async (user) => isElectron() ? await window.electronAPI.createUser(user) : localStorageDB.createUser(user),
    updateUser: async (id, updates) => isElectron() ? await window.electronAPI.updateUser(id, updates) : localStorageDB.updateUser(id, updates),
    getAllUsers: async () => isElectron() ? await window.electronAPI.getAllUsers() : localStorageDB.getAllUsers(),

    // Posts
    getAllPosts: async () => isElectron() ? await window.electronAPI.getAllPosts() : localStorageDB.getAllPosts(),
    getPost: async (id) => isElectron() ? await window.electronAPI.getPost(id) : localStorageDB.getPost(id),
    getPostsByCategory: async (category) => isElectron() ? await window.electronAPI.getPostsByCategory(category) : localStorageDB.getPostsByCategory(category),
    createPost: async (post) => isElectron() ? await window.electronAPI.createPost(post) : localStorageDB.createPost(post),
    updatePost: async (id, updates) => isElectron() ? await window.electronAPI.updatePost(id, updates) : localStorageDB.updatePost(id, updates),
    deletePost: async (id) => isElectron() ? await window.electronAPI.deletePost(id) : localStorageDB.deletePost(id),
    incrementViews: async (id) => isElectron() ? await window.electronAPI.incrementViews(id) : localStorageDB.incrementViews(id),

    // Comments
    addComment: async (comment) => isElectron() ? await window.electronAPI.addComment(comment) : localStorageDB.addComment(comment),
    deleteComment: async (id) => isElectron() ? await window.electronAPI.deleteComment(id) : localStorageDB.deleteComment(id),

    // Reactions
    getReactions: async (postId) => isElectron() ? await window.electronAPI.getReactions(postId) : localStorageDB.getReactions(postId),
    getUserReaction: async (postId, userId) => isElectron() ? await window.electronAPI.getUserReaction(postId, userId) : localStorageDB.getUserReaction(postId, userId),
    addReaction: async (reaction) => isElectron() ? await window.electronAPI.addReaction(reaction) : localStorageDB.addReaction(reaction),
    removeReaction: async (postId, userId) => isElectron() ? await window.electronAPI.removeReaction(postId, userId) : localStorageDB.removeReaction(postId, userId),
    getReactionCounts: async (postId) => isElectron() ? await window.electronAPI.getReactionCounts(postId) : localStorageDB.getReactionCounts(postId),

    // Messages
    getConversations: async (userId) => isElectron() ? await window.electronAPI.getConversations(userId) : localStorageDB.getConversations(userId),
    getMessages: async (u1, u2) => isElectron() ? await window.electronAPI.getMessages(u1, u2) : localStorageDB.getMessages(u1, u2),
    sendMessage: async (msg) => isElectron() ? await window.electronAPI.sendMessage(msg) : localStorageDB.sendMessage(msg),

    // Search
    searchPosts: async (query) => isElectron() ? await window.electronAPI.searchPosts(query) : localStorageDB.searchPosts(query),

    // Settings
    getSetting: async (key) => isElectron() ? await window.electronAPI.getSetting(key) : localStorageDB.getSetting(key),
    setSetting: async (key, value) => isElectron() ? await window.electronAPI.setSetting(key, value) : localStorageDB.setSetting(key, value),
};

export default db;
