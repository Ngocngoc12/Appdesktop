import React, { createContext, useState, useContext, useEffect } from 'react';
import databaseService from '../services/database';

const ForumContext = createContext();

export const useForum = () => {
    const context = useContext(ForumContext);
    if (!context) {
        throw new Error('useForum must be used within a ForumProvider');
    }
    return context;
};

// Sample Users Data
const sampleUsers = [
    { id: 'user-1', name: 'Trần Văn Bình', avatar: null, faculty: 'Công nghệ thông tin', points: 1250 },
    { id: 'user-2', name: 'Lê Thị Cẩm', avatar: null, faculty: 'Khoa học máy tính', points: 980 },
    { id: 'user-3', name: 'Phạm Văn Đức', avatar: null, faculty: 'Công nghệ thông tin', points: 2100 },
    { id: 'user-4', name: 'Hoàng Thị Oanh', avatar: null, faculty: 'Kỹ thuật phần mềm', points: 760 },
    { id: 'user-5', name: 'Nguyễn Văn Hùng', avatar: null, faculty: 'Hệ thống thông tin', points: 1580 },
    { id: 'user-6', name: 'Lê Văn Giang', avatar: null, faculty: 'Công nghệ thông tin', points: 420 },
    { id: 'user-7', name: 'Trần Thị Mai', avatar: null, faculty: 'An toàn thông tin', points: 890 },
    { id: 'user-8', name: 'Vũ Minh Tuấn', avatar: null, faculty: 'Khoa học máy tính', points: 1340 }
];

// Sample data - Dữ liệu mẫu phong phú
const samplePosts = [
    {
        id: 'post-1',
        title: '🔥 [HOT] Làm thế nào để học lập trình hiệu quả? - Chia sẻ từ sinh viên năm 4',
        content: `Mình là sinh viên năm 4 ngành CNTT, sau 4 năm học và làm thêm ở các công ty, mình muốn chia sẻ một số kinh nghiệm học lập trình:

## 1. Chọn ngôn ngữ phù hợp
- Nếu mới bắt đầu: Python hoặc JavaScript
- Nếu muốn làm mobile: Kotlin/Swift hoặc Flutter
- Nếu muốn làm web: JavaScript/TypeScript + React/Vue

## 2. Thực hành nhiều hơn đọc lý thuyết
- Code ít nhất 2-3 tiếng mỗi ngày
- Làm project thực tế, không chỉ xem tutorial
- Tham gia các cuộc thi như Hackathon

## 3. Tài nguyên hay
- freeCodeCamp
- The Odin Project
- CS50 của Harvard

## 4. Quan trọng nhất
Kiên trì và đừng bỏ cuộc! Ai cũng từng gặp khó khăn ban đầu.

Các bạn có câu hỏi gì cứ comment bên dưới nhé! 👇`,
        category: 'hoc-tap',
        author: sampleUsers[0],
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        views: 1562,
        likes: 247,
        comments: [
            {
                id: 'comment-1',
                content: 'Cảm ơn bạn nhiều! Mình đang học Python, bài viết rất hữu ích 🙏',
                author: sampleUsers[1],
                createdAt: new Date(Date.now() - 1800000).toISOString(),
                likes: 15
            },
            {
                id: 'comment-2',
                content: 'Mình thêm: nên học Git sớm, rất quan trọng khi đi làm!',
                author: sampleUsers[2],
                createdAt: new Date(Date.now() - 900000).toISOString(),
                likes: 32
            },
            {
                id: 'comment-3',
                content: 'Bạn ơi cho mình hỏi, học React hay Vue trước ạ?',
                author: sampleUsers[5],
                createdAt: new Date(Date.now() - 600000).toISOString(),
                likes: 5
            }
        ],
        tags: ['lập trình', 'học tập', 'tips', 'career'],
        isPinned: true
    },
    {
        id: 'post-2',
        title: '📚 [Tài liệu] Tổng hợp tài liệu môn Cấu trúc dữ liệu và Giải thuật - Update 2024',
        content: `Xin chào các bạn! Mình đã tổng hợp tất cả tài liệu cần thiết cho môn CTDL&GT:

## 📖 Slide bài giảng
- Chương 1-3: Mảng, Danh sách liên kết, Stack & Queue
- Chương 4-6: Cây, Đồ thị, Bảng băm
- Chương 7-9: Các thuật toán sắp xếp và tìm kiếm

## 📝 Bài tập có lời giải
- 50+ bài tập mẫu với code C++/Python
- Đề thi các năm trước (2020-2024)
- Bài tập LeetCode theo từng chương

## 🎥 Video bài giảng
- Playlist YouTube của thầy Nguyễn Văn A
- MIT OpenCourseWare - Introduction to Algorithms

## 💻 Code mẫu
- GitHub repo với implementation của tất cả CTDL
- Visualgo.net để học trực quan

Link Google Drive: [Liên hệ qua tin nhắn]

⭐ Nếu thấy hữu ích, các bạn like và share giúp mình nhé!`,
        category: 'tai-lieu',
        author: sampleUsers[2],
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        views: 3428,
        likes: 567,
        comments: [
            {
                id: 'comment-4',
                content: 'Tài liệu quá đỉnh! Cảm ơn bạn rất nhiều ❤️',
                author: sampleUsers[3],
                createdAt: new Date(Date.now() - 80000000).toISOString(),
                likes: 28
            },
            {
                id: 'comment-5',
                content: 'Bạn ơi cho mình xin link drive được không ạ?',
                author: sampleUsers[6],
                createdAt: new Date(Date.now() - 75000000).toISOString(),
                likes: 12
            }
        ],
        tags: ['tài liệu', 'CTDL', 'giải thuật', 'đề thi'],
        isPinned: true
    },
    {
        id: 'post-3',
        title: '👥 [Tìm nhóm] Cần 2-3 bạn làm đồ án môn Công nghệ phần mềm - Deadline tháng 12',
        content: `Nhóm mình đang cần thêm 2-3 bạn để làm đồ án môn CNPM!

## 📋 Thông tin đồ án
- **Đề tài**: Xây dựng hệ thống quản lý thư viện online
- **Thời gian**: 8 tuần (deadline cuối tháng 12)
- **Công nghệ dự kiến**: React + Node.js + MongoDB

## 🎯 Yêu cầu
- Biết cơ bản về lập trình web
- Có tinh thần trách nhiệm, làm việc nhóm tốt
- Có thể họp online 2-3 buổi/tuần

## 👤 Thành viên hiện tại
1. Mình - PM & Backend
2. Bạn Hương - Frontend
3. (Đang tuyển thêm 2-3 bạn)

## 📞 Liên hệ
- Zalo: 0912.xxx.xxx
- Email: oanh.htk@gmail.com

Ai có hứng thú inbox mình nhé! 🙌`,
        category: 'nhom-hoc',
        author: sampleUsers[3],
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        views: 892,
        likes: 45,
        comments: [
            {
                id: 'comment-6',
                content: 'Mình có biết React, cho mình tham gia với được không ạ?',
                author: sampleUsers[7],
                createdAt: new Date(Date.now() - 160000000).toISOString(),
                likes: 8
            }
        ],
        tags: ['tìm nhóm', 'đồ án', 'CNPM', 'React', 'NodeJS'],
        isPinned: false
    },
    {
        id: 'post-4',
        title: '💡 [Review] Kinh nghiệm học và thi môn Trí tuệ nhân tạo - Điểm A không khó!',
        content: `Vừa rồi mình được 9.2 điểm môn AI, chia sẻ kinh nghiệm cho các bạn khóa sau:

## 📚 Nội dung môn học
1. Search algorithms (BFS, DFS, A*, ...)
2. Game playing (Minimax, Alpha-Beta)
3. Machine Learning cơ bản
4. Neural Networks
5. NLP basics

## ✅ Tips học tốt
- **Hiểu bản chất**, đừng chỉ học thuộc
- Làm hết bài tập thầy/cô giao
- Code lại các thuật toán bằng tay
- Xem thêm video CS221 của Stanford

## 📝 Tips thi
- Đề thường có: 3 câu lý thuyết + 2 câu bài tập
- Bài tập hay ra: A*, Minimax, Decision Tree
- Nhớ mang máy tính bỏ túi!

## ⚠️ Lưu ý
- Môn này khá nặng, nên học đều từ đầu
- Đồ án chiếm 40%, làm kỹ sẽ rất có lợi

Chúc các bạn học tốt! 🎓`,
        category: 'kinh-nghiem',
        author: sampleUsers[4],
        createdAt: new Date(Date.now() - 259200000).toISOString(),
        views: 2341,
        likes: 189,
        comments: [
            {
                id: 'comment-7',
                content: 'Bạn ơi cho mình hỏi thầy nào dạy hay ạ?',
                author: sampleUsers[0],
                createdAt: new Date(Date.now() - 250000000).toISOString(),
                likes: 6
            },
            {
                id: 'comment-8',
                content: 'Cảm ơn bạn! Năm sau mình cũng học môn này 😊',
                author: sampleUsers[6],
                createdAt: new Date(Date.now() - 240000000).toISOString(),
                likes: 4
            }
        ],
        tags: ['review', 'AI', 'kinh nghiệm', 'tips thi'],
        isPinned: false
    },
    {
        id: 'post-5',
        title: '❓ [Hỏi đáp] Giúp mình bài tập Xác suất thống kê - Xác suất có điều kiện',
        content: `Các bạn ơi giúp mình bài này với, mình không hiểu cách làm 😭

## Đề bài:
Một hộp có 5 bi đỏ và 3 bi xanh. Lấy ngẫu nhiên 2 bi không hoàn lại.
a) Tính xác suất bi thứ 2 là đỏ, biết bi thứ 1 là đỏ
b) Tính xác suất cả 2 bi đều đỏ

## Cách mình làm:
a) P(B2 đỏ | B1 đỏ) = 4/7 ???
b) P(cả 2 đỏ) = 5/8 * 4/7 = 20/56 = 5/14 ???

Mình làm đúng chưa ạ? Giải thích giúp mình với!

#XSTK #BàiTập #Toán`,
        category: 'hoi-dap',
        author: sampleUsers[5],
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        views: 156,
        likes: 12,
        comments: [
            {
                id: 'comment-9',
                content: 'Bạn làm đúng rồi đó! a) Sau khi lấy 1 bi đỏ, còn 4 đỏ trong 7 bi => P = 4/7 ✓',
                author: sampleUsers[2],
                createdAt: new Date(Date.now() - 6000000).toISOString(),
                likes: 18
            },
            {
                id: 'comment-10',
                content: 'Câu b cũng đúng luôn. Nhớ công thức: P(A∩B) = P(A) × P(B|A)',
                author: sampleUsers[4],
                createdAt: new Date(Date.now() - 5500000).toISOString(),
                likes: 15
            }
        ],
        tags: ['toán', 'xác suất', 'bài tập', 'XSTK'],
        isPinned: false
    },
    {
        id: 'post-6',
        title: '🎉 [Sự kiện] Hackathon 2024 - Giải thưởng 50 triệu đồng!',
        content: `## 🏆 HACKATHON SINH VIÊN CNTT 2024

### 📅 Thời gian
- Đăng ký: 01/12 - 15/12/2024
- Thi: 20-22/12/2024 (48 tiếng)

### 🎯 Chủ đề
"Công nghệ vì cộng đồng" - Xây dựng ứng dụng giải quyết vấn đề xã hội

### 💰 Giải thưởng
- 🥇 Nhất: 30,000,000 VNĐ + Cơ hội thực tập
- 🥈 Nhì: 15,000,000 VNĐ
- 🥉 Ba: 5,000,000 VNĐ

### 📋 Điều kiện
- Sinh viên đang học tại các trường ĐH/CĐ
- Nhóm 3-5 thành viên
- Có ý tưởng và khả năng code

### 📝 Đăng ký
Link: hackathon2024.edu.vn

Ai có hứng thú lập team không? Comment bên dưới nha! 🔥`,
        category: 'su-kien',
        author: sampleUsers[7],
        createdAt: new Date(Date.now() - 43200000).toISOString(),
        views: 4521,
        likes: 342,
        comments: [
            {
                id: 'comment-11',
                content: 'Mình đang tìm team nè, có ai join không?',
                author: sampleUsers[1],
                createdAt: new Date(Date.now() - 40000000).toISOString(),
                likes: 24
            },
            {
                id: 'comment-12',
                content: 'Team mình còn thiếu 1 người làm Frontend, ai có hứng thú inbox mình!',
                author: sampleUsers[0],
                createdAt: new Date(Date.now() - 38000000).toISOString(),
                likes: 18
            }
        ],
        tags: ['hackathon', 'sự kiện', 'thi đấu', 'giải thưởng'],
        isPinned: true
    },
    {
        id: 'post-7',
        title: '💻 [Chia sẻ] Setup môi trường phát triển cho sinh viên CNTT',
        content: `Mình chia sẻ setup dev environment của mình cho các bạn mới tham khảo:

## 🖥️ Phần mềm cần thiết

### Code Editor
- **VS Code** (miễn phí, đa năng) ⭐ Recommend
- Extensions hay: Prettier, ESLint, GitLens, Live Server

### Terminal
- Windows Terminal + Git Bash
- Hoặc WSL2 với Ubuntu

### Version Control
- Git (bắt buộc phải học!)
- GitHub Desktop (cho ai mới)

### Database
- MySQL Workbench
- MongoDB Compass
- DBeaver (đa năng)

### API Testing
- Postman
- Insomnia

## 🔧 Setup cho từng ngành

### Web Dev
\`\`\`
Node.js, npm, React DevTools, Redux DevTools
\`\`\`

### Mobile Dev
\`\`\`
Android Studio, Xcode (Mac), Flutter SDK
\`\`\`

### Data Science
\`\`\`
Anaconda, Jupyter, Python packages
\`\`\`

Các bạn có gợi ý gì thêm không? 🤔`,
        category: 'hoc-tap',
        author: sampleUsers[2],
        createdAt: new Date(Date.now() - 518400000).toISOString(),
        views: 1823,
        likes: 234,
        comments: [],
        tags: ['setup', 'tools', 'dev environment', 'VSCode'],
        isPinned: false
    },
    {
        id: 'post-8',
        title: '📖 [Tài liệu] Đề cương ôn tập Mạng máy tính - Kỳ thi cuối kỳ',
        content: `## 📚 ĐỀ CƯƠNG ÔN TẬP MẠNG MÁY TÍNH

### Chương 1: Tổng quan
- Mô hình OSI 7 lớp (thuộc!)
- Mô hình TCP/IP
- So sánh OSI và TCP/IP

### Chương 2: Tầng Vật lý & Liên kết dữ liệu
- Các loại cáp mạng
- MAC address
- Switching, VLAN

### Chương 3: Tầng Mạng
- IP addressing (IPv4, IPv6)
- Subnetting ⚠️ HAY RA THI
- Routing protocols (RIP, OSPF)

### Chương 4: Tầng Giao vận
- TCP vs UDP
- 3-way handshake
- Port numbers

### Chương 5: Tầng Ứng dụng
- HTTP, HTTPS, FTP
- DNS, DHCP
- Email protocols

### 📝 Dạng đề thường gặp
1. Tính toán Subnet (3-4 điểm)
2. Giải thích giao thức (2 điểm)
3. Vẽ sơ đồ mạng (2 điểm)
4. Câu hỏi lý thuyết (3 điểm)

Good luck! 🍀`,
        category: 'tai-lieu',
        author: sampleUsers[6],
        createdAt: new Date(Date.now() - 345600000).toISOString(),
        views: 2156,
        likes: 178,
        comments: [],
        tags: ['mạng máy tính', 'đề cương', 'ôn thi'],
        isPinned: false
    },
    {
        id: 'post-9',
        title: '🤔 [Hỏi đáp] Nên học Frontend hay Backend trước?',
        content: `Mình là sinh viên năm 2, đang phân vân không biết nên focus học Frontend hay Backend trước.

## Tình hình của mình:
- Đã học xong C++, Java cơ bản
- Biết chút HTML/CSS
- Chưa làm project thực tế nào

## Câu hỏi:
1. Nên bắt đầu từ đâu?
2. Lộ trình học như thế nào?
3. Có nên học Fullstack luôn không?

Mong các anh chị đi trước chỉ bảo! 🙏`,
        category: 'hoi-dap',
        author: sampleUsers[5],
        createdAt: new Date(Date.now() - 129600000).toISOString(),
        views: 567,
        likes: 34,
        comments: [
            {
                id: 'comment-13',
                content: 'Theo mình thì nên học Frontend trước vì dễ thấy kết quả, tạo động lực hơn. Sau đó học thêm Backend.',
                author: sampleUsers[2],
                createdAt: new Date(Date.now() - 120000000).toISOString(),
                likes: 28
            },
            {
                id: 'comment-14',
                content: 'Mình nghĩ ngược lại, Backend giúp hiểu logic tốt hơn. Nhưng thực ra học cái nào cũng được, quan trọng là kiên trì!',
                author: sampleUsers[4],
                createdAt: new Date(Date.now() - 115000000).toISOString(),
                likes: 22
            }
        ],
        tags: ['frontend', 'backend', 'career', 'lộ trình'],
        isPinned: false
    },
    {
        id: 'post-10',
        title: '🎓 [Kinh nghiệm] Phỏng vấn thực tập tại các công ty IT lớn',
        content: `Mình vừa pass phỏng vấn thực tập tại FPT Software, chia sẻ kinh nghiệm cho các bạn:

## 📋 Quy trình phỏng vấn

### Vòng 1: Test online (60 phút)
- 20 câu trắc nghiệm logic
- 10 câu trắc nghiệm tiếng Anh
- 2 bài coding (dễ-trung bình)

### Vòng 2: Phỏng vấn kỹ thuật (45 phút)
- Hỏi về CTDL & Giải thuật
- Hỏi về OOP
- Live coding 1 bài
- Hỏi về project đã làm

### Vòng 3: Phỏng vấn HR (30 phút)
- Giới thiệu bản thân
- Tại sao chọn công ty?
- Điểm mạnh/yếu
- Kế hoạch tương lai

## ✅ Tips

1. **Chuẩn bị CV kỹ** - nêu rõ skills, projects
2. **Ôn lại kiến thức nền** - CTDL, OOP, Database
3. **Làm bài trên LeetCode** - ít nhất 50 bài Easy
4. **Practice coding interview** - Pramp, InterviewBit
5. **Chuẩn bị câu hỏi cho HR** - thể hiện sự quan tâm

## 💡 Câu hỏi hay gặp
- Giải thích các nguyên tắc SOLID
- Sự khác biệt giữa Stack và Queue
- REST API là gì?
- Git workflow như thế nào?

Chúc các bạn thành công! 💪`,
        category: 'kinh-nghiem',
        author: sampleUsers[7],
        createdAt: new Date(Date.now() - 604800000).toISOString(),
        views: 3892,
        likes: 456,
        comments: [
            {
                id: 'comment-15',
                content: 'Cảm ơn bạn nhiều! Bài viết rất chi tiết và hữu ích 👏',
                author: sampleUsers[3],
                createdAt: new Date(Date.now() - 590000000).toISOString(),
                likes: 35
            }
        ],
        tags: ['phỏng vấn', 'thực tập', 'FPT', 'career', 'kinh nghiệm'],
        isPinned: false
    }
];

const categories = [
    { id: 'hoc-tap', name: 'Học tập', icon: '📚', description: 'Thảo luận về việc học', color: '#2563eb' },
    { id: 'hoi-dap', name: 'Hỏi đáp', icon: '❓', description: 'Đặt câu hỏi và nhận giải đáp', color: '#10b981' },
    { id: 'tai-lieu', name: 'Tài liệu', icon: '📄', description: 'Chia sẻ tài liệu học tập', color: '#f59e0b' },
    { id: 'nhom-hoc', name: 'Nhóm học', icon: '👥', description: 'Tìm bạn học nhóm', color: '#8b5cf6' },
    { id: 'kinh-nghiem', name: 'Kinh nghiệm', icon: '💡', description: 'Chia sẻ kinh nghiệm', color: '#ec4899' },
    { id: 'su-kien', name: 'Sự kiện', icon: '🎉', description: 'Thông tin sự kiện', color: '#06b6d4' }
];

export const ForumProvider = ({ children }) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPosts();
    }, []);

    const loadPosts = async () => {
        try {
            setLoading(true);
            const loadedPosts = await databaseService.getAllPosts();
            if (loadedPosts && loadedPosts.length > 0) {
                setPosts(loadedPosts);
            } else {
                // Use sample data if no posts in database
                setPosts(samplePosts);
                // Save sample posts to database
                for (const post of samplePosts) {
                    await databaseService.createPost(post);
                }
            }
        } catch (error) {
            console.error('Error loading posts:', error);
            setPosts(samplePosts);
        } finally {
            setLoading(false);
        }
    };

    const savePosts = async (newPosts) => {
        setPosts(newPosts);
        // Database is updated in individual operations
    };

    const createPost = async (postData) => {
        const newPost = {
            id: `post-${Date.now()}`,
            ...postData,
            createdAt: new Date().toISOString(),
            views: 0,
            likes: 0,
            comments: [],
            isPinned: false
        };

        try {
            await databaseService.createPost(newPost);
            setPosts(prevPosts => [newPost, ...prevPosts]);
        } catch (error) {
            console.error('Error creating post:', error);
            setPosts(prevPosts => [newPost, ...prevPosts]);
        }

        return newPost;
    };

    const updatePost = async (postId, updates) => {
        try {
            await databaseService.updatePost(postId, updates);
            setPosts(prevPosts => prevPosts.map(post =>
                post.id === postId ? { ...post, ...updates } : post
            ));
        } catch (error) {
            console.error('Error updating post:', error);
            setPosts(prevPosts => prevPosts.map(post =>
                post.id === postId ? { ...post, ...updates } : post
            ));
        }
    };

    const deletePost = async (postId) => {
        try {
            await databaseService.deletePost(postId);
            setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        } catch (error) {
            console.error('Error deleting post:', error);
            setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        }
    };

    const likePost = async (postId) => {
        const post = posts.find(p => p.id === postId);
        if (post) {
            const newLikes = post.likes + 1;
            await updatePost(postId, { likes: newLikes });
        }
    };

    const addComment = async (postId, commentData) => {
        const newComment = {
            id: `comment-${Date.now()}`,
            ...commentData,
            createdAt: new Date().toISOString(),
            likes: 0
        };

        try {
            await databaseService.createComment(postId, newComment);
            setPosts(prevPosts => prevPosts.map(post =>
                post.id === postId
                    ? { ...post, comments: [...(post.comments || []), newComment] }
                    : post
            ));
        } catch (error) {
            console.error('Error adding comment:', error);
            setPosts(prevPosts => prevPosts.map(post =>
                post.id === postId
                    ? { ...post, comments: [...(post.comments || []), newComment] }
                    : post
            ));
        }

        return newComment;
    };

    const incrementViews = async (postId) => {
        const post = posts.find(p => p.id === postId);
        if (post) {
            const newViews = post.views + 1;
            await updatePost(postId, { views: newViews });
        }
    };

    const getPostById = (postId) => {
        return posts.find(post => post.id === postId);
    };

    const getPostsByCategory = (categoryId) => {
        if (!categoryId) return posts;
        return posts.filter(post => post.category === categoryId);
    };

    const searchPosts = (query) => {
        const lowerQuery = query.toLowerCase();
        return posts.filter(post =>
            post.title.toLowerCase().includes(lowerQuery) ||
            post.content.toLowerCase().includes(lowerQuery) ||
            post.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    };

    const value = {
        posts,
        categories,
        loading,
        createPost,
        updatePost,
        deletePost,
        likePost,
        addComment,
        incrementViews,
        getPostById,
        getPostsByCategory,
        searchPosts
    };

    return (
        <ForumContext.Provider value={value}>
            {children}
        </ForumContext.Provider>
    );
};
