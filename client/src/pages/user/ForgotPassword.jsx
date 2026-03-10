import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('');
    if (!email.trim()) {
      setMessage('Vui lòng nhập email đăng ký.');
      return;
    }
    setSent(true);
    setMessage('Yêu cầu đặt lại mật khẩu đã được ghi nhận. Vui lòng liên hệ quản trị viên nếu bạn không nhận được hướng dẫn trong thời gian sớm nhất.');
  };

  const paleGold = '#D4AF37';
  const pastelYellow = '#FFFBEB';

  return (
    <>
      <style>{`
        .fp-page {
          font-family: 'Montserrat', sans-serif;
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          padding: 1.5rem;
          background: linear-gradient(135deg, ${pastelYellow} 0%, #ffffff 100%);
          color: #0F172A;
          position: relative;
        }
        .fp-card {
          width: 100%; max-width: 480px;
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(20px);
          box-shadow: 0 20px 50px rgba(0,0,0,0.05);
          border: 1px solid rgba(212,175,55,0.1);
          border-radius: 40px;
          padding: 3rem;
          text-align: center;
          position: relative;
          z-index: 1;
        }
        .fp-brand {
          display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
          margin-bottom: 3rem;
        }
        .fp-icon { font-size: 3rem; color: ${paleGold}; }
        .fp-logo {
          font-family: 'Playfair Display', serif; font-size: 1.875rem; font-weight: 700;
          letter-spacing: 0.2em; text-transform: uppercase; color: #0f172a;
        }
        .fp-tagline {
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.4em;
          color: ${paleGold}; margin-top: -4px;
        }
        .fp-heading { margin-bottom: 2.5rem; }
        .fp-title {
          font-family: 'Playfair Display', serif; font-size: 1.875rem; color: #0f172a;
          margin: 0 0 0.5rem 0;
        }
        .fp-desc {
          font-size: 0.9375rem; color: #64748b; font-weight: 300; line-height: 1.6;
          padding: 0 1rem; margin: 0;
        }
        .fp-form { display: flex; flex-direction: column; gap: 2rem; }
        .fp-field { text-align: left; }
        .fp-field label {
          display: block; font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.15em; color: #94a3b8; margin-bottom: 0.5rem; margin-left: 1rem;
        }
        .fp-input-wrap { position: relative; }
        .fp-input-icon {
          position: absolute; left: 1.25rem; top: 50%; transform: translateY(-50%);
          font-size: 1.25rem; color: #94a3b8;
        }
        .fp-input {
          width: 100%; padding: 1rem 1.5rem 1rem 3.5rem;
          background: rgba(255,255,255,0.5); border: 1px solid #f1f5f9;
          border-radius: 9999px; font-size: 0.875rem; outline: none;
          transition: border-color 0.2s, box-shadow 0.2s; color: #0f172a;
        }
        .fp-input::placeholder { color: #cbd5e1; }
        .fp-input:focus {
          border-color: ${paleGold}; box-shadow: 0 0 0 1px ${paleGold};
        }
        .fp-btn {
          width: 100%; padding: 1.25rem 1.5rem;
          background: #0f172a; color: #fff; border: none;
          font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.2em; border-radius: 9999px;
          cursor: pointer; transition: background 0.2s;
          box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
        }
        .fp-btn:hover { background: #1e293b; }
        .fp-msg { margin: 0; padding: 0.75rem; border-radius: 1rem; font-size: 0.875rem; }
        .fp-msg.success { background: rgba(34,197,94,0.1); color: #15803d; }
        .fp-msg.error { background: rgba(239,68,68,0.08); color: #b91c1c; }
        .fp-divider {
          margin-top: 3rem; display: flex; flex-direction: column; gap: 1.5rem; align-items: center;
        }
        .fp-divider-line { width: 3rem; height: 1px; background: #e2e8f0; }
        .fp-back {
          display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em;
          color: #94a3b8; text-decoration: none; transition: color 0.2s;
        }
        .fp-back:hover { color: ${paleGold}; }
        .fp-back .material-symbols-outlined { font-size: 1.125rem; }
        .fp-bg-blur {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          pointer-events: none; z-index: 0; overflow: hidden;
        }
        .fp-bg-blur-1 {
          position: absolute; top: -6rem; left: -6rem; width: 24rem; height: 24rem;
          border-radius: 50%; background: #fff; opacity: 0.4;
          filter: blur(80px);
        }
        .fp-bg-blur-2 {
          position: absolute; bottom: -6rem; right: -6rem; width: 24rem; height: 24rem;
          border-radius: 50%; background: ${paleGold}; opacity: 0.05;
          filter: blur(80px);
        }
        .fp-footer {
          position: fixed; bottom: 2rem; left: 0; right: 0; text-align: center;
          font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.3em;
          z-index: 1;
        }
      `}</style>

      <div className="fp-page">
        <div className="fp-bg-blur">
          <div className="fp-bg-blur-1" />
          <div className="fp-bg-blur-2" />
        </div>

        <div className="fp-card">
          <div className="fp-brand">
            <span className="material-symbols-outlined fp-icon">diamond</span>
            <span className="fp-logo">Luxury Perfume</span>
            <span className="fp-tagline">Haute Parfumerie</span>
          </div>

          <div className="fp-heading">
            <h1 className="fp-title">Quên mật khẩu?</h1>
            <p className="fp-desc">
              Nhập email của bạn để nhận liên kết khôi phục mật khẩu
            </p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="fp-form">
              <div className="fp-field">
                <label htmlFor="fp-email">Email</label>
                <div className="fp-input-wrap">
                  <span className="material-symbols-outlined fp-input-icon">mail</span>
                  <input
                    className="fp-input"
                    id="fp-email"
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              {message && (
                <p className={`fp-msg error`}>{message}</p>
              )}
              <button className="fp-btn" type="submit">Gửi yêu cầu</button>
            </form>
          ) : (
            <p className="fp-msg success">{message}</p>
          )}

          <div className="fp-divider">
            <div className="fp-divider-line" />
            <Link className="fp-back" to="/login">
              <span className="material-symbols-outlined">arrow_back</span>
              Quay lại Đăng nhập
            </Link>
          </div>
        </div>

        <footer className="fp-footer">
          © 2024 LUXURY PERFUME. ALL RIGHTS RESERVED.
        </footer>
      </div>
    </>
  );
};

export default ForgotPassword;
