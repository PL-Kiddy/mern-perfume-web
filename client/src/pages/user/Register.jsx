import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirm: '',
    name: '',
    YOB: '',
    gender: 'male'
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (formData.password !== formData.confirm) {
      setMessage('Mật khẩu không khớp');
      return;
    }
    if (!formData.name || !formData.YOB || !formData.gender) {
      setMessage('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        YOB: Number(formData.YOB),
        gender: formData.gender === 'male'
      };
      const res = await axios.post('http://localhost:5000/api/auth/register', payload);
      localStorage.setItem('token', res.data.token);
      if (res.data.user) {
        localStorage.setItem('role', 'user');
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
      setMessage('Đăng ký thành công!');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Đăng ký thất bại';
      setMessage(errMsg);
    }
  };

  const paleGold = '#D4AF37';
  const deepGold = '#B8860B';
  const pastelMint = '#F0FFF4';

  return (
    <>
      <style>{`
        .reg-page {
          font-family: 'Montserrat', sans-serif;
          min-height: 100vh;
          display: flex; flex-direction: column;
          background: linear-gradient(135deg, ${pastelMint} 0%, #ffffff 100%);
          color: #2D3748;
        }
        .reg-header {
          width: 100%; padding: 2rem 0; text-align: center;
        }
        .reg-header-inner {
          display: flex; flex-direction: column; align-items: center; gap: 0.25rem;
        }
        .reg-logo-row {
          display: flex; align-items: center; gap: 0.5rem;
        }
        .reg-logo-icon { font-size: 2.25rem; color: ${paleGold}; }
        .reg-logo-text {
          font-family: 'Playfair Display', serif; font-size: 1.875rem; font-weight: 700;
          letter-spacing: 0.2em; text-transform: uppercase; color: #0f172a;
        }
        .reg-tagline {
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.4em; color: ${paleGold};
        }
        .reg-main {
          flex: 1; display: flex; align-items: center; justify-content: center;
          padding: 1.5rem 1.5rem 4rem;
        }
        .reg-card {
          max-width: 36rem; width: 100%;
          background: rgba(255,255,255,0.8); backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.5);
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.05);
          border-radius: 40px; padding: 2.5rem 2rem;
        }
        @media (min-width: 768px) {
          .reg-card { padding: 3.5rem; }
        }
        .reg-title-wrap { text-align: center; margin-bottom: 2.5rem; }
        .reg-title {
          font-family: 'Playfair Display', serif; font-size: 1.875rem; color: #0f172a;
          margin: 0 0 0.5rem 0;
        }
        .reg-desc { font-size: 0.875rem; color: #64748b; font-weight: 300; letter-spacing: 0.02em; margin: 0; }
        .reg-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .reg-field label {
          display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em;
          font-weight: 700; color: #94a3b8; margin-bottom: 0.5rem; margin-left: 4px;
        }
        .reg-input {
          width: 100%; background: rgba(255,255,255,0.5); border: 1px solid #f1f5f9;
          border-radius: 1rem; padding: 1rem 1.5rem; font-size: 0.875rem;
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
        }
        .reg-input::placeholder { color: #cbd5e1; }
        .reg-input:focus {
          border-color: ${paleGold}; box-shadow: 0 0 0 3px rgba(212,175,55,0.2);
        }
        .reg-grid {
          display: grid; grid-template-columns: 1fr; gap: 1.5rem;
        }
        @media (min-width: 768px) {
          .reg-grid { grid-template-columns: 1fr 1fr; }
        }
        .reg-gender-wrap label { margin-bottom: 0.75rem; }
        .reg-gender-row {
          display: flex; gap: 2rem; padding-left: 4px;
        }
        .reg-radio-wrap {
          display: flex; align-items: center; gap: 0.75rem; cursor: pointer;
        }
        .reg-radio-wrap input {
          width: 1.25rem; height: 1.25rem; accent-color: ${paleGold};
        }
        .reg-radio-wrap span { font-size: 0.875rem; color: #64748b; }
        .reg-radio-wrap:hover span { color: #0f172a; }
        .reg-msg { margin: 0; padding: 0.75rem; border-radius: 1rem; font-size: 0.875rem; }
        .reg-msg.success { background: rgba(34,197,94,0.1); color: #15803d; }
        .reg-msg.error { background: rgba(239,68,68,0.08); color: #b91c1c; }
        .reg-btn-wrap { padding-top: 1.5rem; }
        .reg-btn {
          width: 100%; background: #0f172a; color: #fff; border: none;
          padding: 1.25rem 1.5rem; border-radius: 1rem; font-size: 0.75rem;
          font-weight: 700; text-transform: uppercase; letter-spacing: 0.3em;
          cursor: pointer; transition: background 0.2s, transform 0.1s;
          box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
        }
        .reg-btn:hover { background: #000; }
        .reg-btn:active { transform: scale(0.98); }
        .reg-footer-card {
          margin-top: 2.5rem; text-align: center; border-top: 1px solid #f1f5f9;
          padding-top: 2rem;
        }
        .reg-footer-card p { font-size: 0.875rem; color: #64748b; font-weight: 300; margin: 0; }
        .reg-footer-link {
          color: ${paleGold}; font-weight: 700; margin-left: 0.25rem; text-decoration: none;
          text-underline-offset: 4px;
        }
        .reg-footer-link:hover { color: ${deepGold}; text-decoration: underline; }
        .reg-page-footer {
          padding: 2rem 0; text-align: center;
          font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.2em;
        }
      `}</style>

      <div className="reg-page">
        <header className="reg-header">
          <div className="reg-header-inner">
            <div className="reg-logo-row">
              <span className="material-symbols-outlined reg-logo-icon">flare</span>
              <span className="reg-logo-text">Luxury Perfume</span>
            </div>
            <span className="reg-tagline">Nghệ thuật hương thơm nguyên bản</span>
          </div>
        </header>

        <main className="reg-main">
          <div className="reg-card">
            <div className="reg-title-wrap">
              <h1 className="reg-title">Tham Gia Cùng Chúng Tôi</h1>
              <p className="reg-desc">Tạo tài khoản để nhận những ưu đãi đặc quyền</p>
            </div>

            <form onSubmit={handleSubmit} className="reg-form">
              <div className="reg-field">
                <label htmlFor="name">Họ và tên</label>
                <input
                  className="reg-input"
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Nguyễn Văn A"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="reg-grid">
                <div className="reg-field">
                  <label htmlFor="email">Email</label>
                  <input
                    className="reg-input"
                    id="email"
                    type="email"
                    name="email"
                    placeholder="example@luxury.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="reg-field">
                  <label htmlFor="YOB">Năm sinh</label>
                  <input
                    className="reg-input"
                    id="YOB"
                    type="number"
                    name="YOB"
                    placeholder="1990"
                    value={formData.YOB}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="reg-field reg-gender-wrap">
                <label>Giới tính</label>
                <div className="reg-gender-row">
                  <label className="reg-radio-wrap">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={handleChange}
                    />
                    <span>Nam</span>
                  </label>
                  <label className="reg-radio-wrap">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={handleChange}
                    />
                    <span>Nữ</span>
                  </label>
                </div>
              </div>
              <div className="reg-grid">
                <div className="reg-field">
                  <label htmlFor="password">Mật khẩu</label>
                  <input
                    className="reg-input"
                    id="password"
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="reg-field">
                  <label htmlFor="confirm">Xác nhận mật khẩu</label>
                  <input
                    className="reg-input"
                    id="confirm"
                    type="password"
                    name="confirm"
                    placeholder="••••••••"
                    value={formData.confirm}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              {message && (
                <p className={`reg-msg ${message.includes('thành công') ? 'success' : 'error'}`}>
                  {message.includes('thành công') ? '✅ ' : '❌ '}{message}
                </p>
              )}
              <div className="reg-btn-wrap">
                <button className="reg-btn" type="submit">Đăng ký ngay</button>
              </div>
            </form>

            <div className="reg-footer-card">
              <p>
                Đã có tài khoản?{' '}
                <Link className="reg-footer-link" to="/login">Đăng nhập</Link>
              </p>
            </div>
          </div>
        </main>

        <footer className="reg-page-footer">
          © 2024 Luxury Perfume. All Rights Reserved.
        </footer>
      </div>
    </>
  );
};

export default Register;
