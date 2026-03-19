import React, { createContext, useState, useContext, useEffect } from 'react';
import databaseService from '../services/database';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Demo users - Dữ liệu người dùng mẫu
const demoUsers = [
    {
        id: 'demo-1',
        name: 'Nguyễn Văn A',
        email: 'demo@sforum.edu.vn',
        password: 'demo123',
        studentId: 'SV20210001',
        faculty: 'Công nghệ thông tin',
        avatar: null,
        role: 'student',
        joinDate: '2024-01-15T00:00:00.000Z',
        points: 1520,
        badges: ['Thành viên tích cực', 'Người hỏi hay', 'Top contributor']
    },
    {
        id: 'user-1',
        name: 'Trần Văn Bình',
        email: 'binh.tv@sforum.edu.vn',
        password: '123456',
        studentId: 'SV20210045',
        faculty: 'Công nghệ thông tin',
        avatar: null,
        role: 'student',
        joinDate: '2024-02-20T00:00:00.000Z',
        points: 1250,
        badges: ['Thành viên mới', 'Người chia sẻ']
    },
    {
        id: 'user-2',
        name: 'Lê Thị Cẩm',
        email: 'cam.lt@sforum.edu.vn',
        password: '123456',
        studentId: 'SV20210089',
        faculty: 'Khoa học máy tính',
        avatar: null,
        role: 'student',
        joinDate: '2024-03-10T00:00:00.000Z',
        points: 980,
        badges: ['Thành viên mới']
    }
];

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        initializeAuth();
    }, []);

    const initializeAuth = async () => {
        try {
            // Initialize demo users if not exists
            const users = await databaseService.getAllUsers();
            if (!users || users.length === 0) {
                // Save demo users to database
                for (const demoUser of demoUsers) {
                    await databaseService.createUser(demoUser);
                }
            }

            // Load user from localStorage (session persistence)
            const savedUser = localStorage.getItem('sforum_user');
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } catch (error) {
            console.error('Error initializing auth:', error);
            // Fallback to localStorage
            const savedUsers = localStorage.getItem('sforum_users');
            if (!savedUsers) {
                localStorage.setItem('sforum_users', JSON.stringify(demoUsers));
            }
            const savedUser = localStorage.getItem('sforum_user');
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            // Try to find user in database
            const users = await databaseService.getAllUsers();
            const foundUser = users.find(u => u.email === email && u.password === password);

            if (foundUser) {
                const { password: _, ...userWithoutPassword } = foundUser;
                setUser(userWithoutPassword);
                localStorage.setItem('sforum_user', JSON.stringify(userWithoutPassword));
                return { success: true };
            }

            // Demo user for testing
            if (email === 'demo@sforum.edu.vn' && password === 'demo123') {
                const demoUser = {
                    id: 'demo-1',
                    name: 'Nguyễn Văn A',
                    email: 'demo@sforum.edu.vn',
                    studentId: 'SV20210001',
                    faculty: 'Công nghệ thông tin',
                    avatar: null,
                    role: 'student',
                    joinDate: new Date().toISOString(),
                    points: 150,
                    badges: ['Thành viên mới', 'Người hỏi tích cực']
                };
                setUser(demoUser);
                localStorage.setItem('sforum_user', JSON.stringify(demoUser));
                return { success: true };
            }

            return { success: false, error: 'Email hoặc mật khẩu không đúng' };
        } catch (error) {
            console.error('Login error:', error);

            // Fallback to localStorage
            const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
            const foundUser = users.find(u => u.email === email && u.password === password);

            if (foundUser) {
                const { password: _, ...userWithoutPassword } = foundUser;
                setUser(userWithoutPassword);
                localStorage.setItem('sforum_user', JSON.stringify(userWithoutPassword));
                return { success: true };
            }

            // Demo user for testing
            if (email === 'demo@sforum.edu.vn' && password === 'demo123') {
                const demoUser = {
                    id: 'demo-1',
                    name: 'Nguyễn Văn A',
                    email: 'demo@sforum.edu.vn',
                    studentId: 'SV20210001',
                    faculty: 'Công nghệ thông tin',
                    avatar: null,
                    role: 'student',
                    joinDate: new Date().toISOString(),
                    points: 150,
                    badges: ['Thành viên mới', 'Người hỏi tích cực']
                };
                setUser(demoUser);
                localStorage.setItem('sforum_user', JSON.stringify(demoUser));
                return { success: true };
            }

            return { success: false, error: 'Email hoặc mật khẩu không đúng' };
        }
    };

    const register = async (userData) => {
        try {
            const users = await databaseService.getAllUsers();

            // Check if email exists
            if (users.find(u => u.email === userData.email)) {
                return { success: false, error: 'Email đã được sử dụng' };
            }

            const newUser = {
                id: `user-${Date.now()}`,
                ...userData,
                role: 'student',
                joinDate: new Date().toISOString(),
                points: 0,
                badges: ['Thành viên mới'],
                avatar: null
            };

            await databaseService.createUser(newUser);

            const { password: _, ...userWithoutPassword } = newUser;
            setUser(userWithoutPassword);
            localStorage.setItem('sforum_user', JSON.stringify(userWithoutPassword));

            return { success: true };
        } catch (error) {
            console.error('Register error:', error);

            // Fallback to localStorage
            const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');

            if (users.find(u => u.email === userData.email)) {
                return { success: false, error: 'Email đã được sử dụng' };
            }

            const newUser = {
                id: `user-${Date.now()}`,
                ...userData,
                role: 'student',
                joinDate: new Date().toISOString(),
                points: 0,
                badges: ['Thành viên mới'],
                avatar: null
            };

            users.push(newUser);
            localStorage.setItem('sforum_users', JSON.stringify(users));

            const { password: _, ...userWithoutPassword } = newUser;
            setUser(userWithoutPassword);
            localStorage.setItem('sforum_user', JSON.stringify(userWithoutPassword));

            return { success: true };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('sforum_user');
    };

    const updateProfile = async (updates) => {
        try {
            const updatedUser = { ...user, ...updates };
            await databaseService.updateUser(user.id, updates);
            setUser(updatedUser);
            localStorage.setItem('sforum_user', JSON.stringify(updatedUser));
        } catch (error) {
            console.error('Update profile error:', error);
            // Fallback to localStorage
            const updatedUser = { ...user, ...updates };
            setUser(updatedUser);
            localStorage.setItem('sforum_user', JSON.stringify(updatedUser));

            const users = JSON.parse(localStorage.getItem('sforum_users') || '[]');
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = { ...users[userIndex], ...updates };
                localStorage.setItem('sforum_users', JSON.stringify(users));
            }
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
