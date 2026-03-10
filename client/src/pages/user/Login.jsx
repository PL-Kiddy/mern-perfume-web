import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      localStorage.setItem('token', res.data.token);
      if (res.data.user) {
        localStorage.setItem('role', res.data.user.isAdmin ? 'admin' : 'user');
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
      setMessage('Đăng nhập thành công!');
      setTimeout(() => navigate('/'), 800);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Đăng nhập thất bại';
      setMessage(errorMessage);
    }
  };

  const IMG_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCAqLrUhiHXdetqrHR243r4VsMCBGVkJt6H82gukdWzA8ch8MY_9-mcP3rOKWnWYjK5MSRkL4LWqMyRpF5vwNHp5tWW0bW-cFsySSwv5uHWWnNoREYXHn0IYcGB2fq-u99p4Q7zhbeRnk06S0DuvBVX8QgSWKcwc56389ugIX7XETVEGRtHXE5vu4IaAYhP5NdkW3SomedBF9OR-7E_v_PuxA9QyKaCWUaHgsMYdEOrqPNep2vMSg5Khg0tzBz1mmpgzzqXzzKIivk';

  const paleGold = '#D4AF37';
  const deepGold = '#B8860B';
  const darkCharcoal = '#1A1A1A';
  const pastelPink = '#FFF0F3';

  return (
    <>
      <style>{`
        .lux-login-wrap {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 100;
          display: flex; height: 100vh; width: 100%;
          font-family: 'Montserrat', sans-serif; color: #1e293b; overflow: hidden;
        }
        .lux-login-left {
          display: none; width: 50%; position: relative; overflow: hidden;
        }
        @media (min-width: 1024px) {
          .lux-login-left { display: block; }
        }
        .lux-login-img {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
        }
        .lux-login-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.1); }
        .lux-login-left-text {
          position: absolute; bottom: 3rem; left: 3rem; color: #fff; z-index: 2;
        }
        .lux-login-left-title {
          font-family: 'Playfair Display', serif; font-size: 2.8rem; line-height: 1.2;
          margin: 0 0 1rem 0; font-weight: 400;
        }
        .lux-login-left-sub {
          font-size: 0.75rem; letter-spacing: 0.2em; text-transform: uppercase;
          opacity: 0.9; margin: 0;
        }
        .lux-login-right {
          width: 100%; display: flex; align-items: center; justify-content: center; padding: 2rem;
          background: linear-gradient(135deg, ${pastelPink} 0%, #ffffff 100%);
        }
        @media (min-width: 1024px) {
          .lux-login-right { width: 50%; padding: 3rem 6rem; }
        }
        .lux-login-inner { width: 100%; max-width: 28rem; }
        .lux-login-brand {
          display: flex; flex-direction: column; align-items: center; text-align: center;
          margin-bottom: 3rem;
        }
        .lux-login-icon { font-size: 3rem; color: ${paleGold}; margin-bottom: 1rem; }
        .lux-login-logo {
          font-family: 'Playfair Display', serif; font-size: 1.75rem; font-weight: 700;
          letter-spacing: 0.2em; text-transform: uppercase; color: #0f172a; margin: 0;
        }
        .lux-login-tagline {
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.4em;
          color: ${paleGold}; margin-top: 0.25rem;
        }
        .lux-login-heading { margin-bottom: 2.5rem; }
        .lux-login-welcome {
          font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #0f172a;
          margin: 0 0 0.5rem 0;
        }
        .lux-login-desc { font-size: 0.875rem; color: #64748b; margin: 0; }
        .lux-login-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .lux-login-field { display: flex; flex-direction: column; gap: 0.5rem; }
        .lux-login-label-row { display: flex; justify-content: space-between; align-items: center; }
        .lux-login-label {
          display: block; font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.15em; color: #64748b;
        }
        .lux-login-forgot {
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em;
          color: ${paleGold}; text-decoration: none; transition: color 0.2s ease;
        }
        .lux-login-forgot:hover { color: ${deepGold}; }
        .lux-login-input {
          width: 100%; padding: 0.75rem 0; background: transparent; border: none;
          border-bottom: 1px solid #e2e8f0; font-size: 0.875rem; outline: none;
          transition: border-color 0.2s ease;
        }
        .lux-login-input::placeholder { color: #94a3b8; }
        .lux-login-input:focus { border-bottom-color: ${paleGold}; }
        .lux-login-msg { margin: 0; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; }
        .lux-login-msg.success { background: rgba(34,197,94,0.1); color: #15803d; }
        .lux-login-msg.error { background: rgba(239,68,68,0.08); color: #b91c1c; }
        .lux-login-actions { padding-top: 1rem; }
        .lux-login-btn {
          width: 100%; padding: 1rem 1.5rem; background: ${darkCharcoal}; color: #fff;
          border: none; font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.2em; border-radius: 4px; cursor: pointer;
          transition: background 0.2s ease, box-shadow 0.2s ease;
          box-shadow: 0 10px 25px -10px rgba(0,0,0,0.3);
        }
        .lux-login-btn:hover {
          background: #000; box-shadow: 0 16px 32px -10px rgba(0,0,0,0.4);
        }
        .lux-login-footer { margin-top: 3rem; text-align: center; }
        .lux-login-footer-text { font-size: 0.875rem; color: #64748b; margin: 0; }
        .lux-login-footer-link {
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em;
          color: ${paleGold}; text-decoration: none; margin-left: 0.25rem;
        }
        .lux-login-footer-link:hover { text-decoration: underline; }
        .lux-login-legal {
          margin-top: 5rem; display: flex; justify-content: center; gap: 1.5rem; opacity: 0.5;
        }
        .lux-login-legal a {
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: #64748b;
          text-decoration: none; transition: color 0.2s ease;
        }
        .lux-login-legal a:hover { color: ${paleGold}; }
        .lux-login-home {
          margin-top: 1.5rem; text-align: center;
        }
        .lux-login-home a {
          display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em;
          color: #64748b; text-decoration: none; padding: 0.5rem 1rem;
          border: 1px solid #e2e8f0; border-radius: 999px;
          transition: color 0.2s ease, border-color 0.2s ease;
        }
        .lux-login-home a:hover { color: ${paleGold}; border-color: ${paleGold}; }
        .lux-login-home .material-symbols-outlined { font-size: 1.125rem; }
      `}</style>

      <div className="lux-login-wrap">
        <div className="lux-login-left">
          <img alt="Luxury Perfume" className="lux-login-img" src={IMG_URL} />
          <div className="lux-login-overlay" />
          <div className="lux-login-left-text">
            <h2 className="lux-login-left-title">Nghệ thuật <br /> của sự tinh tế</h2>
            <p className="lux-login-left-sub">Bộ sưu tập độc bản 2024</p>
          </div>
        </div>

        <div className="lux-login-right">
          <div className="lux-login-inner">
            <div className="lux-login-brand">
              <span className="material-symbols-outlined lux-login-icon">auto_awesome</span>
              <h1 className="lux-login-logo">Luxury Perfume</h1>
              <span className="lux-login-tagline">Hội tụ tinh hoa hương sắc</span>
            </div>

            <div className="lux-login-heading">
              <h2 className="lux-login-welcome">Chào mừng trở lại</h2>
              <p className="lux-login-desc">Vui lòng nhập thông tin để truy cập vào tài khoản của bạn.</p>
            </div>

            <form onSubmit={handleSubmit} className="lux-login-form">
              <div className="lux-login-field">
                <label className="lux-login-label" htmlFor="email">Email</label>
                <input
                  className="lux-login-input"
                  id="email"
                  type="email"
                  name="email"
                  placeholder="example@luxury.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="lux-login-field">
                <div className="lux-login-label-row">
                  <label className="lux-login-label" htmlFor="password">Mật khẩu</label>
                  <Link className="lux-login-forgot" to="/forgot-password">Quên mật khẩu?</Link>
                </div>
                <input
                  className="lux-login-input"
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
              {message && (
                <p className={`lux-login-msg ${message.includes('thành công') ? 'success' : 'error'}`}>
                  {message.includes('thành công') ? '✅ ' : '❌ '}{message}
                </p>
              )}
              <div className="lux-login-actions">
                <button className="lux-login-btn" type="submit">Đăng nhập</button>
              </div>
            </form>

            <div className="lux-login-footer">
              <p className="lux-login-footer-text">
                Chưa có tài khoản?{' '}
                <Link className="lux-login-footer-link" to="/register">Tạo tài khoản mới</Link>
              </p>
            </div>

            <div className="lux-login-home">
              <Link to="/">
                <span className="material-symbols-outlined">arrow_back</span>
                Quay lại trang chủ
              </Link>
            </div>

            <div className="lux-login-legal">
              <Link to="#">Điều khoản</Link>
              <Link to="#">Bảo mật</Link>
              <Link to="#">Trợ giúp</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
