const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

// Database path - trong thư mục userData của app
const dbPath = path.join(app.getPath('userData'), 'sforum.db');

let db = null;

function initDatabase() {
    db = new Database(dbPath);

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Create tables
    db.exec(`
        -- Users table
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            studentId TEXT,
            faculty TEXT,
            avatar TEXT,
            role TEXT DEFAULT 'student',
            joinDate TEXT DEFAULT CURRENT_TIMESTAMP,
            points INTEGER DEFAULT 0,
            badges TEXT DEFAULT '[]',
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- Posts table
        CREATE TABLE IF NOT EXISTS posts (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            category TEXT NOT NULL,
            authorId TEXT NOT NULL,
            views INTEGER DEFAULT 0,
            isPinned INTEGER DEFAULT 0,
            tags TEXT DEFAULT '[]',
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (authorId) REFERENCES users(id)
        );

        -- Comments table
        CREATE TABLE IF NOT EXISTS comments (
            id TEXT PRIMARY KEY,
            postId TEXT NOT NULL,
            authorId TEXT NOT NULL,
            content TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
            FOREIGN KEY (authorId) REFERENCES users(id)
        );

        -- Reactions table (like, love, haha, wow, sad, angry)
        CREATE TABLE IF NOT EXISTS reactions (
            id TEXT PRIMARY KEY,
            postId TEXT,
            commentId TEXT,
            userId TEXT NOT NULL,
            type TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(postId, userId),
            UNIQUE(commentId, userId),
            FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
            FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE,
            FOREIGN KEY (userId) REFERENCES users(id)
        );

        -- Messages table
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            senderId TEXT NOT NULL,
            receiverId TEXT NOT NULL,
            content TEXT NOT NULL,
            isRead INTEGER DEFAULT 0,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (senderId) REFERENCES users(id),
            FOREIGN KEY (receiverId) REFERENCES users(id)
        );

        -- AI Chat History
        CREATE TABLE IF NOT EXISTS ai_chat_history (
            id TEXT PRIMARY KEY,
            userId TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userId) REFERENCES users(id)
        );

        -- Settings table
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
    `);

    // Insert default demo user if not exists
    const demoUser = db.prepare('SELECT * FROM users WHERE email = ?').get('demo@sforum.edu.vn');
    if (!demoUser) {
        db.prepare(`
            INSERT INTO users (id, name, email, password, studentId, faculty, points, badges)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            'demo-1',
            'Nguyễn Văn A',
            'demo@sforum.edu.vn',
            'demo123',
            'SV20210001',
            'Công nghệ thông tin',
            1520,
            JSON.stringify(['Thành viên tích cực', 'Người hỏi hay', 'Top contributor'])
        );

        // Insert sample users
        const sampleUsers = [
            ['user-1', 'Trần Văn Bình', 'binh@sforum.edu.vn', '123456', 'SV20210045', 'Công nghệ thông tin', 1250],
            ['user-2', 'Lê Thị Cẩm', 'cam@sforum.edu.vn', '123456', 'SV20210089', 'Khoa học máy tính', 980],
            ['user-3', 'Phạm Văn Đức', 'duc@sforum.edu.vn', '123456', 'SV20210123', 'Công nghệ thông tin', 2100],
            ['user-4', 'Hoàng Thị Oanh', 'oanh@sforum.edu.vn', '123456', 'SV20210156', 'Kỹ thuật phần mềm', 760],
            ['user-5', 'Nguyễn Văn Hùng', 'hung@sforum.edu.vn', '123456', 'SV20210189', 'Hệ thống thông tin', 1580],
        ];

        const insertUser = db.prepare(`
            INSERT INTO users (id, name, email, password, studentId, faculty, points, badges)
            VALUES (?, ?, ?, ?, ?, ?, ?, '["Thành viên mới"]')
        `);

        for (const user of sampleUsers) {
            insertUser.run(...user);
        }

        // Insert sample posts
        const samplePosts = [
            {
                id: 'post-1',
                title: '🔥 [HOT] Làm thế nào để học lập trình hiệu quả?',
                content: 'Mình là sinh viên năm 4 ngành CNTT, sau 4 năm học và làm thêm ở các công ty, mình muốn chia sẻ một số kinh nghiệm học lập trình...',
                category: 'hoc-tap',
                authorId: 'user-1',
                views: 1562,
                isPinned: 1,
                tags: JSON.stringify(['lập trình', 'học tập', 'tips'])
            },
            {
                id: 'post-2',
                title: '📚 [Tài liệu] Tổng hợp tài liệu môn CTDL & Giải thuật',
                content: 'Xin chào các bạn! Mình đã tổng hợp tất cả tài liệu cần thiết cho môn CTDL&GT...',
                category: 'tai-lieu',
                authorId: 'user-3',
                views: 3428,
                isPinned: 1,
                tags: JSON.stringify(['tài liệu', 'CTDL', 'giải thuật'])
            },
            {
                id: 'post-3',
                title: '👥 [Tìm nhóm] Cần 2-3 bạn làm đồ án môn CNPM',
                content: 'Nhóm mình đang cần thêm 2-3 bạn để làm đồ án môn CNPM! Đề tài: Xây dựng hệ thống quản lý thư viện online...',
                category: 'nhom-hoc',
                authorId: 'user-4',
                views: 892,
                isPinned: 0,
                tags: JSON.stringify(['tìm nhóm', 'đồ án', 'CNPM'])
            },
            {
                id: 'post-4',
                title: '❓ [Hỏi đáp] Giúp mình bài tập Xác suất thống kê',
                content: 'Các bạn ơi giúp mình bài này với: Một hộp có 5 bi đỏ và 3 bi xanh...',
                category: 'hoi-dap',
                authorId: 'user-2',
                views: 156,
                isPinned: 0,
                tags: JSON.stringify(['toán', 'xác suất', 'bài tập'])
            },
            {
                id: 'post-5',
                title: '🎉 [Sự kiện] Hackathon 2024 - Giải thưởng 50 triệu!',
                content: 'HACKATHON SINH VIÊN CNTT 2024\nThời gian: 20-22/12/2024\nChủ đề: Công nghệ vì cộng đồng...',
                category: 'su-kien',
                authorId: 'user-5',
                views: 4521,
                isPinned: 1,
                tags: JSON.stringify(['hackathon', 'sự kiện', 'thi đấu'])
            }
        ];

        const insertPost = db.prepare(`
            INSERT INTO posts (id, title, content, category, authorId, views, isPinned, tags)
            VALUES (@id, @title, @content, @category, @authorId, @views, @isPinned, @tags)
        `);

        for (const post of samplePosts) {
            insertPost.run(post);
        }

        // Insert sample reactions
        const sampleReactions = [
            { id: 'r1', postId: 'post-1', userId: 'demo-1', type: 'like' },
            { id: 'r2', postId: 'post-1', userId: 'user-2', type: 'love' },
            { id: 'r3', postId: 'post-1', userId: 'user-3', type: 'like' },
            { id: 'r4', postId: 'post-2', userId: 'demo-1', type: 'love' },
            { id: 'r5', postId: 'post-2', userId: 'user-1', type: 'like' },
            { id: 'r6', postId: 'post-5', userId: 'user-2', type: 'wow' },
        ];

        const insertReaction = db.prepare(`
            INSERT INTO reactions (id, postId, userId, type) VALUES (?, ?, ?, ?)
        `);

        for (const r of sampleReactions) {
            insertReaction.run(r.id, r.postId, r.userId, r.type);
        }

        // Insert sample comments
        const sampleComments = [
            { id: 'c1', postId: 'post-1', authorId: 'user-2', content: 'Cảm ơn bạn nhiều! Bài viết rất hữu ích 🙏' },
            { id: 'c2', postId: 'post-1', authorId: 'user-3', content: 'Mình thêm: nên học Git sớm, rất quan trọng khi đi làm!' },
            { id: 'c3', postId: 'post-2', authorId: 'user-4', content: 'Tài liệu quá đỉnh! Cảm ơn bạn ❤️' },
        ];

        const insertComment = db.prepare(`
            INSERT INTO comments (id, postId, authorId, content) VALUES (?, ?, ?, ?)
        `);

        for (const c of sampleComments) {
            insertComment.run(c.id, c.postId, c.authorId, c.content);
        }
    }

    console.log('Database initialized at:', dbPath);
    return db;
}

// Database API functions
const dbApi = {
    // Users
    getUser: (id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id),
    getUserByEmail: (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email),
    createUser: (user) => {
        const stmt = db.prepare(`
            INSERT INTO users (id, name, email, password, studentId, faculty, points, badges)
            VALUES (@id, @name, @email, @password, @studentId, @faculty, @points, @badges)
        `);
        return stmt.run(user);
    },
    updateUser: (id, updates) => {
        const fields = Object.keys(updates).map(k => `${k} = @${k}`).join(', ');
        const stmt = db.prepare(`UPDATE users SET ${fields} WHERE id = @id`);
        return stmt.run({ id, ...updates });
    },
    getAllUsers: () => db.prepare('SELECT id, name, email, faculty, points, avatar FROM users').all(),

    // Posts
    getAllPosts: () => {
        return db.prepare(`
            SELECT p.*, u.name as authorName, u.avatar as authorAvatar,
                   (SELECT COUNT(*) FROM reactions WHERE postId = p.id) as reactionCount,
                   (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentCount
            FROM posts p
            JOIN users u ON p.authorId = u.id
            ORDER BY p.isPinned DESC, p.createdAt DESC
        `).all();
    },
    getPost: (id) => {
        const post = db.prepare(`
            SELECT p.*, u.name as authorName, u.avatar as authorAvatar, u.faculty as authorFaculty
            FROM posts p
            JOIN users u ON p.authorId = u.id
            WHERE p.id = ?
        `).get(id);

        if (post) {
            post.comments = db.prepare(`
                SELECT c.*, u.name as authorName, u.avatar as authorAvatar
                FROM comments c
                JOIN users u ON c.authorId = u.id
                WHERE c.postId = ?
                ORDER BY c.createdAt ASC
            `).all(id);

            post.reactions = db.prepare(`
                SELECT type, COUNT(*) as count FROM reactions WHERE postId = ? GROUP BY type
            `).all(id);
        }
        return post;
    },
    getPostsByCategory: (category) => {
        return db.prepare(`
            SELECT p.*, u.name as authorName, u.avatar as authorAvatar,
                   (SELECT COUNT(*) FROM reactions WHERE postId = p.id) as reactionCount,
                   (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentCount
            FROM posts p
            JOIN users u ON p.authorId = u.id
            WHERE p.category = ?
            ORDER BY p.isPinned DESC, p.createdAt DESC
        `).all(category);
    },
    createPost: (post) => {
        const stmt = db.prepare(`
            INSERT INTO posts (id, title, content, category, authorId, tags)
            VALUES (@id, @title, @content, @category, @authorId, @tags)
        `);
        return stmt.run(post);
    },
    updatePost: (id, updates) => {
        const fields = Object.keys(updates).map(k => `${k} = @${k}`).join(', ');
        const stmt = db.prepare(`UPDATE posts SET ${fields}, updatedAt = CURRENT_TIMESTAMP WHERE id = @id`);
        return stmt.run({ id, ...updates });
    },
    deletePost: (id) => db.prepare('DELETE FROM posts WHERE id = ?').run(id),
    incrementViews: (id) => db.prepare('UPDATE posts SET views = views + 1 WHERE id = ?').run(id),

    // Comments
    addComment: (comment) => {
        const stmt = db.prepare(`
            INSERT INTO comments (id, postId, authorId, content)
            VALUES (@id, @postId, @authorId, @content)
        `);
        return stmt.run(comment);
    },
    deleteComment: (id) => db.prepare('DELETE FROM comments WHERE id = ?').run(id),

    // Reactions
    getReactions: (postId) => {
        return db.prepare(`
            SELECT r.*, u.name as userName FROM reactions r
            JOIN users u ON r.userId = u.id
            WHERE r.postId = ?
        `).all(postId);
    },
    getUserReaction: (postId, userId) => {
        return db.prepare('SELECT * FROM reactions WHERE postId = ? AND userId = ?').get(postId, userId);
    },
    addReaction: (reaction) => {
        // Remove existing reaction first
        db.prepare('DELETE FROM reactions WHERE postId = ? AND userId = ?').run(reaction.postId, reaction.userId);
        // Add new reaction
        const stmt = db.prepare(`
            INSERT INTO reactions (id, postId, userId, type)
            VALUES (@id, @postId, @userId, @type)
        `);
        return stmt.run(reaction);
    },
    removeReaction: (postId, userId) => {
        return db.prepare('DELETE FROM reactions WHERE postId = ? AND userId = ?').run(postId, userId);
    },
    getReactionCounts: (postId) => {
        return db.prepare(`
            SELECT type, COUNT(*) as count FROM reactions WHERE postId = ? GROUP BY type
        `).all(postId);
    },

    // Messages
    getConversations: (userId) => {
        return db.prepare(`
            SELECT DISTINCT 
                CASE WHEN senderId = ? THEN receiverId ELSE senderId END as partnerId,
                (SELECT name FROM users WHERE id = partnerId) as partnerName,
                (SELECT avatar FROM users WHERE id = partnerId) as partnerAvatar,
                (SELECT content FROM messages 
                 WHERE (senderId = ? AND receiverId = partnerId) OR (senderId = partnerId AND receiverId = ?)
                 ORDER BY createdAt DESC LIMIT 1) as lastMessage,
                (SELECT createdAt FROM messages 
                 WHERE (senderId = ? AND receiverId = partnerId) OR (senderId = partnerId AND receiverId = ?)
                 ORDER BY createdAt DESC LIMIT 1) as lastMessageTime
            FROM messages
            WHERE senderId = ? OR receiverId = ?
        `).all(userId, userId, userId, userId, userId, userId, userId);
    },
    getMessages: (userId1, userId2) => {
        return db.prepare(`
            SELECT m.*, u.name as senderName FROM messages m
            JOIN users u ON m.senderId = u.id
            WHERE (senderId = ? AND receiverId = ?) OR (senderId = ? AND receiverId = ?)
            ORDER BY createdAt ASC
        `).all(userId1, userId2, userId2, userId1);
    },
    sendMessage: (message) => {
        const stmt = db.prepare(`
            INSERT INTO messages (id, senderId, receiverId, content)
            VALUES (@id, @senderId, @receiverId, @content)
        `);
        return stmt.run(message);
    },

    // Search
    searchPosts: (query) => {
        return db.prepare(`
            SELECT p.*, u.name as authorName,
                   (SELECT COUNT(*) FROM reactions WHERE postId = p.id) as reactionCount
            FROM posts p
            JOIN users u ON p.authorId = u.id
            WHERE p.title LIKE ? OR p.content LIKE ? OR p.tags LIKE ?
            ORDER BY p.createdAt DESC
        `).all(`%${query}%`, `%${query}%`, `%${query}%`);
    },

    // AI Chat
    saveAIChatMessage: (msg) => {
        const stmt = db.prepare(`
            INSERT INTO ai_chat_history (id, userId, role, content)
            VALUES (@id, @userId, @role, @content)
        `);
        return stmt.run(msg);
    },
    getAIChatHistory: (userId, limit = 50) => {
        return db.prepare(`
            SELECT * FROM ai_chat_history WHERE userId = ?
            ORDER BY createdAt DESC LIMIT ?
        `).all(userId, limit);
    },

    // Settings
    getSetting: (key) => {
        const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return row ? row.value : null;
    },
    setSetting: (key, value) => {
        return db.prepare(`
            INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)
        `).run(key, value);
    }
};

module.exports = { initDatabase, dbApi };
