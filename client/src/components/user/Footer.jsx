import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/footerLuxury.css';

const Footer = () => {
  return (
    <footer className="lux-footer">
      <div className="lux-footer-inner">
        <div className="lux-footer-grid">
          <div className="lux-footer-brand">
            <div className="lux-footer-logo">
              <span className="material-symbols-outlined lux-footer-icon">abc</span>
              <span className="lux-footer-title">Luxury Perfume</span>
            </div>
            <p className="lux-footer-desc">
              Nơi hội tụ những giá trị thẩm mỹ đỉnh cao trong ngành công nghiệp nước hoa. Chúng tôi cam kết mang đến trải nghiệm mua sắm đẳng cấp và sản phẩm chính hãng 100%.
            </p>
            <div className="lux-footer-social">
              <a className="lux-footer-social-btn" href="#" aria-label="Social">
                <span className="material-symbols-outlined">public</span>
              </a>
              <a className="lux-footer-social-btn" href="#" aria-label="Share">
                <span className="material-symbols-outlined">share</span>
              </a>
            </div>
          </div>

          <div className="lux-footer-col">
            <h4 className="lux-footer-heading">Khám phá</h4>
            <ul className="lux-footer-links">
              <li><Link to="/products">Dành cho Nữ</Link></li>
              <li><Link to="/products">Dành cho Nam</Link></li>
              <li><Link to="/products">Hương Unisex</Link></li>
              <li><Link to="/products">Nước hoa Niche</Link></li>
            </ul>
          </div>

          <div className="lux-footer-col">
            <h4 className="lux-footer-heading">Dịch vụ</h4>
            <ul className="lux-footer-links">
              <li><a href="#">Thẻ thành viên</a></li>
              <li><a href="#">Gói quà cao cấp</a></li>
              <li><a href="#">Tư vấn mùi hương</a></li>
              <li><a href="#">Bảo hành & Đổi trả</a></li>
            </ul>
          </div>

          <div className="lux-footer-col">
            <h4 className="lux-footer-heading">Bản tin độc quyền</h4>
            <p className="lux-footer-news-desc">Đăng ký để nhận thông tin về các sự kiện ra mắt và ưu đãi riêng tư.</p>
            <div className="lux-footer-news">
              <input
                type="email"
                className="lux-footer-news-input"
                placeholder="Email của bạn"
                aria-label="Email"
              />
              <button type="button" className="lux-footer-news-btn">Gửi ngay</button>
            </div>
          </div>
        </div>

        <div className="lux-footer-bottom">
          <p className="lux-footer-copy">© 2024 LUXURY PERFUME. ALL RIGHTS RESERVED.</p>
          <div className="lux-footer-legal">
            <a href="#">Điều khoản</a>
            <a href="#">Bảo mật</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
