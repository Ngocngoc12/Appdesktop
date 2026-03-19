const fs = require('fs');
const path = require('path');
const { app } = require('electron');

// Database path - trong thư mục userData của app
const dbPath = path.join(app.getPath('userData'), 'sforum-data.json');

// Default data structure
const defaultData = {
    users: [
        { id: 'demo-1', name: 'Nguyễn Văn A', email: 'demo@sforum.edu.vn', password: 'demo123', studentId: 'SV20210001', faculty: 'Công nghệ thông tin', points: 1520, badges: ['Thành viên tích cực'], role: 'student', joinDate: new Date().toISOString() },
        { id: 'user-1', name: 'Trần Văn Bình', email: 'binh@sforum.edu.vn', password: '123456', studentId: 'SV20210045', faculty: 'Công nghệ thông tin', points: 1250, role: 'student' },
        { id: 'user-2', name: 'Lê Thị Cẩm', email: 'cam@sforum.edu.vn', password: '123456', studentId: 'SV20210089', faculty: 'Khoa học máy tính', points: 980, role: 'student' },
        { id: 'user-3', name: 'Phạm Văn Đức', email: 'duc@sforum.edu.vn', password: '123456', studentId: 'SV20210123', faculty: 'Công nghệ thông tin', points: 2100, role: 'student' },
        { id: 'user-4', name: 'Hoàng Thị Oanh', email: 'oanh@sforum.edu.vn', password: '123456', studentId: 'SV20210156', faculty: 'Kỹ thuật phần mềm', points: 760, role: 'student' },
    ],
    posts: [
        { id: 'post-1', title: '🔥 [HOT] Làm thế nào để học lập trình hiệu quả?', content: 'Mình là sinh viên năm 4 ngành CNTT...', category: 'hoc-tap', authorId: 'user-1', views: 1562, isPinned: 1, tags: ['lập trình', 'học tập'], createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: 'post-2', title: '📚 [Tài liệu] Tổng hợp tài liệu CTDL & Giải thuật', content: 'Xin chào các bạn! Mình đã tổng hợp...', category: 'tai-lieu', authorId: 'user-3', views: 3428, isPinned: 1, tags: ['tài liệu', 'CTDL'], createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: 'post-3', title: '👥 [Tìm nhóm] Cần 2-3 bạn làm đồ án CNPM', content: 'Nhóm mình đang cần thêm...', category: 'nhom-hoc', authorId: 'user-4', views: 892, isPinned: 0, tags: ['tìm nhóm', 'đồ án'], createdAt: new Date(Date.now() - 172800000).toISOString() },
        { id: 'post-4', title: '❓ [Hỏi đáp] Giúp mình bài Xác suất thống kê', content: 'Các bạn ơi giúp mình bài này...', category: 'hoi-dap', authorId: 'user-2', views: 156, isPinned: 0, tags: ['toán', 'xác suất'], createdAt: new Date(Date.now() - 7200000).toISOString() },
        { id: 'post-5', title: '🎉 [Sự kiện] Hackathon 2024 - 50 triệu!', content: 'HACKATHON SINH VIÊN CNTT 2024...', category: 'su-kien', authorId: 'user-1', views: 4521, isPinned: 1, tags: ['hackathon', 'sự kiện'], createdAt: new Date(Date.now() - 43200000).toISOString() },
    ],
    comments: [
        { id: 'c1', postId: 'post-1', authorId: 'user-2', content: 'Cảm ơn bạn nhiều! 🙏', createdAt: new Date(Date.now() - 1800000).toISOString() },
        { id: 'c2', postId: 'post-1', authorId: 'user-3', content: 'Bài viết rất hữu ích!', createdAt: new Date(Date.now() - 900000).toISOString() },
    ],
    reactions: [
        { id: 'r1', postId: 'post-1', userId: 'demo-1', type: 'like', createdAt: new Date().toISOString() },
        { id: 'r2', postId: 'post-1', userId: 'user-2', type: 'love', createdAt: new Date().toISOString() },
        { id: 'r3', postId: 'post-2', userId: 'demo-1', type: 'love', createdAt: new Date().toISOString() },
    ],
    messages: [],
    conversations: [
        {
            id: 1,
            name: 'Nhóm Đồ án CNPM',
            avatar: '👥',
            isGroup: true,
            online: true,
            members: ['Trần Văn B', 'Lê Thị C', 'Phạm Văn D'],
            messages: [
                { id: 1, sender: 'Trần Văn B', content: 'Chào cả nhóm!', time: new Date(Date.now() - 3600000).toISOString(), isMe: false },
                { id: 2, sender: 'me', content: 'Chào bạn!', time: new Date(Date.now() - 3000000).toISOString(), isMe: true },
                { id: 3, sender: 'Trần Văn B', content: 'Mai họp nhóm lúc 14h nhé', time: new Date(Date.now() - 1800000).toISOString(), isMe: false }
            ]
        },
        {
            id: 2,
            name: 'Lê Thị C',
            avatar: 'LC',
            isGroup: false,
            online: true,
            messages: [
                { id: 1, sender: 'Lê Thị C', content: 'Bạn ơi, cho mình xin tài liệu môn CTDL được không?', time: new Date(Date.now() - 7200000).toISOString(), isMe: false },
                { id: 2, sender: 'me', content: 'Được bạn, mình gửi nhé', time: new Date(Date.now() - 7000000).toISOString(), isMe: true },
                { id: 3, sender: 'Lê Thị C', content: 'Cảm ơn bạn đã chia sẻ tài liệu!', time: new Date(Date.now() - 6800000).toISOString(), isMe: false }
            ]
        },
        {
            id: 3,
            name: 'Phạm Văn D',
            avatar: 'PD',
            isGroup: false,
            online: false,
            messages: [
                { id: 1, sender: 'me', content: 'Bạn làm xong bài tập chưa?', time: new Date(Date.now() - 86400000).toISOString(), isMe: true },
                { id: 2, sender: 'Phạm Văn D', content: 'Làm rồi bạn, cần mình giúp gì không?', time: new Date(Date.now() - 86000000).toISOString(), isMe: false },
            ]
        },
    ],
    settings: {}
};

let data = null;

// Load database from file
function loadDatabase() {
    try {
        if (fs.existsSync(dbPath)) {
            const content = fs.readFileSync(dbPath, 'utf8');
            data = JSON.parse(content);
            console.log('Database loaded from:', dbPath);
        } else {
            data = { ...defaultData };
            saveDatabase();
            console.log('Database created at:', dbPath);
        }
    } catch (error) {
        console.error('Error loading database:', error);
        data = { ...defaultData };
        saveDatabase();
    }
    return data;
}

// Save database to file
function saveDatabase() {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Error saving database:', error);
    }
}

// Generate unique ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Database API
const dbApi = {
    // Users
    getUser: (id) => data.users.find(u => u.id === id),
    getUserByEmail: (email) => data.users.find(u => u.email === email),
    createUser: (user) => {
        const newUser = { ...user, id: user.id || generateId(), createdAt: new Date().toISOString() };
        data.users.push(newUser);
        saveDatabase();
        return newUser;
    },
    updateUser: (id, updates) => {
        const index = data.users.findIndex(u => u.id === id);
        if (index !== -1) {
            data.users[index] = { ...data.users[index], ...updates };
            saveDatabase();
            return data.users[index];
        }
        return null;
    },
    getAllUsers: () => data.users,

    // Posts
    getAllPosts: () => {
        return data.posts.map(post => {
            const author = data.users.find(u => u.id === post.authorId) || { name: 'Unknown' };
            const postReactions = data.reactions.filter(r => r.postId === post.id);
            const postComments = data.comments.filter(c => c.postId === post.id);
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
        const post = data.posts.find(p => p.id === id);
        if (!post) return null;
        const author = data.users.find(u => u.id === post.authorId) || { name: 'Unknown' };
        const postReactions = data.reactions.filter(r => r.postId === id);
        const postComments = data.comments.filter(c => c.postId === id).map(c => {
            const commentAuthor = data.users.find(u => u.id === c.authorId) || { name: 'Unknown' };
            return { ...c, authorName: commentAuthor.name, authorAvatar: commentAuthor.avatar };
        });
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
    getPostsByCategory: (category) => dbApi.getAllPosts().filter(p => p.category === category),
    createPost: (post) => {
        const newPost = {
            ...post,
            id: post.id || generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            views: 0,
            isPinned: 0
        };
        data.posts.unshift(newPost);
        saveDatabase();
        return newPost;
    },
    updatePost: (id, updates) => {
        const index = data.posts.findIndex(p => p.id === id);
        if (index !== -1) {
            data.posts[index] = { ...data.posts[index], ...updates, updatedAt: new Date().toISOString() };
            saveDatabase();
            return data.posts[index];
        }
        return null;
    },
    deletePost: (id) => {
        data.posts = data.posts.filter(p => p.id !== id);
        data.comments = data.comments.filter(c => c.postId !== id);
        data.reactions = data.reactions.filter(r => r.postId !== id);
        saveDatabase();
    },
    incrementViews: (id) => {
        const post = data.posts.find(p => p.id === id);
        if (post) {
            post.views = (post.views || 0) + 1;
            saveDatabase();
        }
    },

    // Comments
    addComment: (comment) => {
        const newComment = {
            ...comment,
            id: comment.id || generateId(),
            createdAt: new Date().toISOString()
        };
        data.comments.push(newComment);
        saveDatabase();
        return newComment;
    },
    deleteComment: (id) => {
        data.comments = data.comments.filter(c => c.id !== id);
        saveDatabase();
    },

    // Reactions
    getReactions: (postId) => {
        return data.reactions.filter(r => r.postId === postId).map(r => ({
            ...r,
            userName: data.users.find(u => u.id === r.userId)?.name || 'Unknown'
        }));
    },
    getUserReaction: (postId, userId) => data.reactions.find(r => r.postId === postId && r.userId === userId),
    addReaction: (reaction) => {
        // Remove existing reaction
        data.reactions = data.reactions.filter(r => !(r.postId === reaction.postId && r.userId === reaction.userId));
        const newReaction = {
            ...reaction,
            id: reaction.id || generateId(),
            createdAt: new Date().toISOString()
        };
        data.reactions.push(newReaction);
        saveDatabase();
        return newReaction;
    },
    removeReaction: (postId, userId) => {
        data.reactions = data.reactions.filter(r => !(r.postId === postId && r.userId === userId));
        saveDatabase();
    },
    getReactionCounts: (postId) => {
        const postReactions = data.reactions.filter(r => r.postId === postId);
        const counts = {};
        postReactions.forEach(r => {
            counts[r.type] = (counts[r.type] || 0) + 1;
        });
        return Object.entries(counts).map(([type, count]) => ({ type, count }));
    },

    // Conversations & Messages
    getConversations: () => data.conversations,
    saveConversations: (conversations) => {
        data.conversations = conversations;
        saveDatabase();
    },
    getMessages: (u1, u2) => {
        return data.messages.filter(m =>
            (m.senderId === u1 && m.receiverId === u2) ||
            (m.senderId === u2 && m.receiverId === u1)
        ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    },
    sendMessage: (msg) => {
        const newMsg = {
            ...msg,
            id: msg.id || generateId(),
            createdAt: new Date().toISOString(),
            isRead: 0
        };
        data.messages.push(newMsg);
        saveDatabase();
        return newMsg;
    },

    // Search
    searchPosts: (query) => {
        const lowerQuery = query.toLowerCase();
        return dbApi.getAllPosts().filter(p =>
            p.title.toLowerCase().includes(lowerQuery) ||
            p.content.toLowerCase().includes(lowerQuery)
        );
    },

    // Settings
    getSetting: (key) => data.settings[key],
    setSetting: (key, value) => {
        data.settings[key] = value;
        saveDatabase();
    },

    // Get database path (for debugging)
    getDbPath: () => dbPath
};

module.exports = {
    initDatabase: loadDatabase,
    dbApi,
    getDbPath: () => dbPath
};
