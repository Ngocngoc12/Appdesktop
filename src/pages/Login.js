import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email || !formData.password) {
            setError('Vui lòng nhập đầy đủ thông tin');
            return;
        }

        setIsLoading(true);
        const result = login(formData.email, formData.password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error);
        }
        setIsLoading(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-left">
                    <div className="auth-brand">
                        <span className="brand-icon">📚</span>
                        <h1>Sforum</h1>
                    </div>
                    <h2>Chào mừng bạn trở lại!</h2>
                    <p>Đăng nhập để tiếp tục kết nối và học tập cùng cộng đồng sinh viên</p>

                    <div className="auth-features">
                        <div className="feature">
                            <span>💬</span>
                            <p>Thảo luận và chia sẻ kiến thức</p>
                        </div>
                        <div className="feature">
                            <span>📖</span>
                            <p>Truy cập tài liệu học tập phong phú</p>
                        </div>
                        <div className="feature">
                            <span>👥</span>
                            <p>Kết nối với sinh viên cùng ngành</p>
                        </div>
                    </div>
                </div>

                <div className="auth-right">
                    <div className="auth-form-container">
                        <h3>Đăng nhập</h3>
                        <p>Nhập thông tin tài khoản của bạn</p>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form className="auth-form" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <div className="input-with-icon">
                                    <Mail size={20} />
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        placeholder="example@university.edu.vn"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">Mật khẩu</label>
                                <div className="input-with-icon">
                                    <Lock size={20} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="password"
                                        name="password"
                                        placeholder="Nhập mật khẩu"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    <button
                                        type="button"
                                        className="toggle-password"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-options">
                                <label className="checkbox-label">
                                    <input type="checkbox" />
                                    <span>Ghi nhớ đăng nhập</span>
                                </label>
                                <a href="#" className="forgot-password">Quên mật khẩu?</a>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <div className="spinner" style={{ width: 20, height: 20 }}></div>
                                ) : (
                                    <>
                                        <LogIn size={20} />
                                        Đăng nhập
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="auth-divider">
                            <span>hoặc</span>
                        </div>

                        <div className="demo-account">
                            <p>Tài khoản demo để thử nghiệm:</p>
                            <code>Email: demo@sforum.edu.vn | Mật khẩu: demo123</code>
                        </div>

                        <p className="auth-switch">
                            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
