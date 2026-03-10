import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../../styles/navbarLuxury.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (location.pathname.startsWith('/admin/dashboard')) {
    return null;
  }

  return (
    <header className="lux-header">
      <div className="lux-nav">
        <Link to="/" className="lux-logo">
          <span className="material-symbols-outlined lux-gold">abc</span>
          <div>
            <div className="lux-logo-title">Luxury Perfume</div>
            <div className="lux-logo-sub">Haute Parfumerie</div>
          </div>
        </Link>

        <nav className="lux-nav-links">
          <Link className="lux-nav-link" to="/">Trang chủ</Link>
          <Link
            className={`lux-nav-link ${location.pathname === '/products' ? 'active' : ''}`}
            to="/products"
          >
            Sản phẩm
          </Link>
          <Link
            className={`lux-nav-link ${location.pathname === '/brands' ? 'active' : ''}`}
            to="/brands"
          >
            Thương hiệu
          </Link>
        </nav>

        <div className="lux-nav-actions">
          {token ? (
            <div className="lux-profile" ref={dropdownRef}>
              <button
                className="lux-profile-btn"
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <span className="lux-profile-name">
                  {user?.name ? user.name.split(' ').slice(-1)[0] : 'Tài khoản'}
                </span>
                <span className="lux-profile-avatar">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1X6G4Wyx3buWlsNDwSUL4v98snJaXI7STO3zw-O5zhw9EmL_91KZKUWjOlvry-esbdnm8_XvCtB2XHw-SJQW1gePKuOiULEEjngiEHVk5GdwiIx4kzcMjzacBVcwdbCflaDDni5zRTgiArmgTBp2KHqbYMDMUtRnvpovUhG5icKFs_ZpwYfqHf_cGzTE7_SvD0MyNhPd5_sT1cDobNWxEBA4_iAzheHsTMWiSDDAR42HkJWris8XKdMnLBuDFZ5YKeheVBHW65dA"
                    alt="Avatar"
                  />
                </span>
              </button>

              {showDropdown && (
                <div className="lux-profile-menu">
                  {role === 'admin' && (
                    <Link to="/admin/dashboard" className="lux-profile-item" onClick={() => setShowDropdown(false)}>
                      Quản lý Admin
                    </Link>
                  )}
                  <Link to="/profile" className="lux-profile-item" onClick={() => setShowDropdown(false)}>
                    Hồ sơ cá nhân
                  </Link>
                  <button
                    className="lux-profile-item"
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setShowDropdown(false);
                    }}
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="lux-cta" to="/login">Đăng nhập</Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
