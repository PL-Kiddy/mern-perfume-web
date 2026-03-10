import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminSidebar = () => {
  const navigate = useNavigate();

  const sidebarStyle = {
    width: '280px',
    height: '100vh',
    position: 'fixed',
    left: 0,
    top: 0,
    background: 'linear-gradient(180deg, #1a1a1a 0%, #2c3e50 100%)',
    padding: '30px 0',
    color: '#fff',
    boxShadow: '4px 0 15px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column'
  };

  const linkStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 30px',
    color: 'rgba(255,255,255,0.7)',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
    fontSize: '0.95em',
    letterSpacing: '0.5px',
    borderLeft: '4px solid transparent',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
      color: '#fff',
      borderLeft: '4px solid #fff'
    }
  };

  const activeLinkStyle = {
    ...linkStyle,
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#fff',
    borderLeft: '4px solid #fff'
  };

  const logoStyle = {
    fontSize: '28px',
    fontWeight: '600',
    padding: '30px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    marginBottom: '30px',
    textAlign: 'center',
    letterSpacing: '2px',
    color: '#fff'
  };

  const handleBackHome = () => {
    navigate('/');
  };

  return (
    <div style={sidebarStyle}>
      <div style={logoStyle}>Admin Panel</div>
      
      <nav>
        <Link to="/admin/dashboard" style={window.location.pathname === '/admin/dashboard' ? activeLinkStyle : linkStyle}>
          📊 Dashboard
        </Link>
        <Link to="/" style={linkStyle} onClick={handleBackHome}>
          🏠 Về trang chủ
        </Link>
      </nav>
    </div>
  );
};

export default AdminSidebar;