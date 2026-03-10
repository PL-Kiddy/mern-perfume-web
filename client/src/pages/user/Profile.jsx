import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const SOFT_GOLD = '#FDFBF7';
const DEEP_GOLD = '#B8860B';

const Profile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    YOB: '',
    gender: ''
  });
  const [message, setMessage] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/members/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const fetched = res.data || {};
        const genderStr = typeof fetched.gender === 'boolean' ? (fetched.gender ? 'male' : 'female') : (fetched.gender || '');
        setProfile({ ...fetched, gender: genderStr });
      } catch (err) {
        setMessage('❌ Không thể tải thông tin profile');
      }
    };
    fetchProfile();
  }, [token]);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...profile };
      if (payload.gender === 'male') payload.gender = true;
      else if (payload.gender === 'female') payload.gender = false;
      await axios.put('http://localhost:5000/api/members/me', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('✅ Cập nhật thông tin thành công');
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Cập nhật thông tin thất bại';
      setMessage('❌ ' + errMsg);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage('❌ Mật khẩu mới không khớp');
      return;
    }
    try {
      const res = await axios.put('http://localhost:5000/api/members/me/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const forceLogout = res.data?.forceLogout;
      setMessage('✅ Đổi mật khẩu thành công');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      if (forceLogout) {
        setTimeout(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }, 1200);
      }
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Đổi mật khẩu thất bại';
      setMessage('❌ ' + errMsg);
    }
  };

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 80 }, (_, i) => currentYear - 80 + i).reverse();

  return (
    <>
      <style>{`
        .pf-wrap {
          min-height: 100vh;
          background: linear-gradient(135deg, ${PASTEL_MINT} 0%, #ffffff 100%);
          font-family: 'Montserrat', sans-serif;
          color: #0f172a;
        }
        .pf-main {
          max-width: 80rem;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
        }
        @media (min-width: 1024px) {
          .pf-main { padding: 4rem 3rem 5rem; }
        }
        .pf-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .pf-back {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1.2rem;
          border-radius: 999px;
          border: 1px solid rgba(212, 175, 55, 0.4);
          background: rgba(255,255,255,0.9);
          color: #64748b;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          text-decoration: none;
          transition: color 0.2s, border-color 0.2s, background 0.2s;
        }
        .pf-back:hover {
          color: ${PALE_GOLD};
          border-color: ${PALE_GOLD};
          background: ${SOFT_GOLD};
        }
        .pf-back .material-symbols-outlined { font-size: 1.2rem; }
        .pf-section {
          margin-bottom: 3rem;
        }
        .pf-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(8px);
          border-radius: 2rem;
          padding: 2rem 1.5rem;
          box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.6);
        }
        @media (min-width: 1024px) {
          .pf-card { padding: 3rem; }
        }
        .pf-card-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.75rem;
          color: #0f172a;
          margin-bottom: 0.5rem;
        }
        .pf-card-desc {
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 300;
          margin-bottom: 2rem;
        }
        .pf-message {
          margin-bottom: 1.5rem;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          font-size: 0.85rem;
        }
        .pf-message.ok {
          background: #ecfdf5;
          color: #166534;
          border: 1px solid #bbf7d0;
        }
        .pf-message.err {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }
        .pf-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }
        @media (min-width: 768px) {
          .pf-grid { grid-template-columns: 1fr 1fr; }
        }
        .pf-field {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .pf-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: #94a3b8;
          padding-left: 2px;
        }
        .pf-input,
        .pf-select {
          width: 100%;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .pf-input:focus,
        .pf-select:focus {
          border-color: ${PALE_GOLD};
          box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.25);
        }
        .pf-input:disabled {
          background: #f8fafc;
          cursor: not-allowed;
          color: #94a3b8;
        }
        .pf-actions {
          padding-top: 1.5rem;
        }
        .pf-btn-save {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.9rem 2rem;
          background: #0f172a;
          color: #fff;
          border: none;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          cursor: pointer;
          box-shadow: 0 10px 24px -8px rgba(15, 23, 42, 0.4);
          transition: background 0.2s;
        }
        .pf-btn-save:hover {
          background: #1e293b;
        }
        .pf-btn-save .material-symbols-outlined { font-size: 1.25rem; }
        .pf-password-wrap {
          max-width: 32rem;
        }
        .pf-btn-password {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.9rem 2rem;
          background: transparent;
          color: ${PALE_GOLD};
          border: 1px solid ${PALE_GOLD};
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          cursor: pointer;
          transition: background 0.2s, color 0.2s;
        }
        .pf-btn-password:hover {
          background: ${PALE_GOLD};
          color: #fff;
        }
      `}</style>

      <div className="pf-wrap">
        <main className="pf-main">
          <div className="pf-top">
            <div />
            <Link to="/" className="pf-back">
              <span className="material-symbols-outlined">arrow_back</span>
              Quay lại trang chủ
            </Link>
          </div>

          <section className="pf-section">
            <div className="pf-card">
              <h3 className="pf-card-title">Thông tin cá nhân</h3>
              <p className="pf-card-desc">
                Cập nhật thông tin tài khoản của bạn để nhận những ưu đãi đặc quyền.
              </p>

              {message && (
                <p className={`pf-message ${message.includes('✅') ? 'ok' : 'err'}`}>
                  {message}
                </p>
              )}

              <form onSubmit={handleUpdateProfile}>
                <div className="pf-grid">
                  <div className="pf-field">
                    <label className="pf-label">Họ và tên</label>
                    <input
                      type="text"
                      name="name"
                      value={profile.name || ''}
                      onChange={handleProfileChange}
                      className="pf-input"
                      placeholder="Nhập họ và tên"
                    />
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={profile.email || ''}
                      disabled
                      className="pf-input"
                    />
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Năm sinh</label>
                    <select
                      name="YOB"
                      value={profile.YOB || ''}
                      onChange={handleProfileChange}
                      className="pf-select"
                    >
                      <option value="">Chọn năm sinh</option>
                      {yearOptions.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Giới tính</label>
                    <select
                      name="gender"
                      value={profile.gender || ''}
                      onChange={handleProfileChange}
                      className="pf-select"
                    >
                      <option value="">Chọn giới tính</option>
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                      <option value="other">Khác</option>
                    </select>
                  </div>
                </div>
                <div className="pf-actions">
                  <button type="submit" className="pf-btn-save">
                    <span className="material-symbols-outlined">save</span>
                    Lưu thay đổi
                  </button>
                </div>
              </form>
            </div>
          </section>

          <section className="pf-section">
            <div className="pf-card">
              <h3 className="pf-card-title">Đổi mật khẩu</h3>
              <p className="pf-card-desc">
                Đảm bảo an toàn cho tài khoản của bạn bằng cách sử dụng mật khẩu mạnh.
              </p>

              <form onSubmit={handleChangePassword} className="pf-password-wrap">
                <div className="pf-grid" style={{ gridTemplateColumns: '1fr' }}>
                  <div className="pf-field">
                    <label className="pf-label">Mật khẩu hiện tại</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      className="pf-input"
                      placeholder="••••••••••••"
                      required
                    />
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Mật khẩu mới</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      className="pf-input"
                      placeholder="Nhập mật khẩu mới"
                      required
                    />
                  </div>
                  <div className="pf-field">
                    <label className="pf-label">Xác nhận mật khẩu</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange}
                      className="pf-input"
                      placeholder="Xác nhận mật khẩu mới"
                      required
                    />
                  </div>
                </div>
                <div className="pf-actions">
                  <button type="submit" className="pf-btn-password">
                    Cập nhật mật khẩu
                  </button>
                </div>
              </form>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default Profile;
