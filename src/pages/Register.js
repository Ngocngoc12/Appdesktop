import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, User, GraduationCap, UserPlus } from 'lucide-react';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { register, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        studentId: '',
        faculty: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const faculties = [
        'Công nghệ thông tin',
        'Kỹ thuật phần mềm',
        'Khoa học máy tính',
        'Hệ thống thông tin',
        'An toàn thông tin',
        'Trí tuệ nhân tạo',
        'Kinh tế',
        'Quản trị kinh doanh',
        'Ngoại ngữ',
        'Khác'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Vui lòng nhập họ tên';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Vui lòng nhập email';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!formData.studentId.trim()) {
            newErrors.studentId = 'Vui lòng nhập mã sinh viên';
        }

        if (!formData.faculty) {
            newErrors.faculty = 'Vui lòng chọn khoa/ngành';
        }

        if (!formData.password) {
            newErrors.password = 'Vui lòng nhập mật khẩu';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setIsLoading(true);
        const result = register({
            name: formData.name,
            email: formData.email,
            studentId: formData.studentId,
            faculty: formData.faculty,
            password: formData.password
        });

        if (result.success) {
            navigate('/');
        } else {
            setErrors({ submit: result.error });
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
                    <h2>Tham gia cộng đồng!</h2>
                    <p>Đăng ký để trở thành thành viên của Sforum và bắt đầu hành trình học tập</p>

                    <div className="auth-features">
                        <div className="feature">
                            <span>🎯</span>
                            <p>Đặt câu hỏi và nhận giải đáp nhanh chóng</p>
                        </div>
                        <div className="feature">
                            <span>📚</span>
                            <p>Chia sẻ và tải tài liệu học tập</p>
                        </div>
                        <div className="feature">
                            <span>🏆</span>
                            <p>Tích điểm và nhận huy hiệu thành tích</p>
                        </div>
                    </div>
                </div>

                <div className="auth-right">
                    <div className="auth-form-container">
                        <h3>Đăng ký tài khoản</h3>
                        <p>Điền thông tin để tạo tài khoản mới</p>

                        {errors.submit && (
                            <div className="error-message">
                                {errors.submit}
                            </div>
                        )}

                        <form className="auth-form" onSubmit={handleSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="name">Họ và tên</label>
                                    <div className="input-with-icon">
                                        <User size={20} />
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            placeholder="Nguyễn Văn A"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={errors.name ? 'error' : ''}
                                        />
                                    </div>
                                    {errors.name && <span className="error-text">{errors.name}</span>}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="studentId">Mã sinh viên</label>
                                    <div className="input-with-icon">
                                        <GraduationCap size={20} />
                                        <input
                                            type="text"
                                            id="studentId"
                                            name="studentId"
                                            placeholder="SV20210001"
                                            value={formData.studentId}
                                            onChange={handleChange}
                                            className={errors.studentId ? 'error' : ''}
                                        />
                                    </div>
                                    {errors.studentId && <span className="error-text">{errors.studentId}</span>}
                                </div>
                            </div>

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
                                        className={errors.email ? 'error' : ''}
                                    />
                                </div>
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="faculty">Khoa/Ngành</label>
                                <select
                                    id="faculty"
                                    name="faculty"
                                    value={formData.faculty}
                                    onChange={handleChange}
                                    className={`form-select ${errors.faculty ? 'error' : ''}`}
                                >
                                    <option value="">Chọn khoa/ngành</option>
                                    {faculties.map(f => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                                {errors.faculty && <span className="error-text">{errors.faculty}</span>}
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="password">Mật khẩu</label>
                                    <div className="input-with-icon">
                                        <Lock size={20} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password"
                                            name="password"
                                            placeholder="Tối thiểu 6 ký tự"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className={errors.password ? 'error' : ''}
                                        />
                                        <button
                                            type="button"
                                            className="toggle-password"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>
                                    {errors.password && <span className="error-text">{errors.password}</span>}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="confirmPassword">Xác nhận mật khẩu</label>
                                    <div className="input-with-icon">
                                        <Lock size={20} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            placeholder="Nhập lại mật khẩu"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className={errors.confirmPassword ? 'error' : ''}
                                        />
                                    </div>
                                    {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                                </div>
                            </div>

                            <div className="form-options">
                                <label className="checkbox-label">
                                    <input type="checkbox" required />
                                    <span>Tôi đồng ý với <a href="#">Điều khoản sử dụng</a></span>
                                </label>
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
                                        <UserPlus size={20} />
                                        Đăng ký
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="auth-switch">
                            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
