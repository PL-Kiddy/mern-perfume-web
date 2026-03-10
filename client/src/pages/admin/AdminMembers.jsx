import React, { useEffect, useMemo, useState, useRef } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const SOFT_GOLD = '#FDFBF7';

const AdminMembers = () => {
  const [members, setMembers] = useState([]);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/members/collectors', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMembers(res.data || []);
      } catch (err) {
        setMessage('Không thể tải danh sách thành viên');
        console.error(err);
      }
    };

    fetchMembers();
  }, [token]);

  const filteredMembers = useMemo(() => {
    if (!search) return members;
    const q = search.toLowerCase();
    return members.filter((m) => {
      const name = (m.name || '').toLowerCase();
      const email = (m.email || '').toLowerCase();
      const phone = (m.phone || m.phoneNumber || m.phone_number || '').toLowerCase();
      return name.includes(q) || email.includes(q) || phone.includes(q);
    });
  }, [members, search]);

  const PER_PAGE = 10;
  const totalMembers = members.length;
  const visibleMembers = filteredMembers.length;
  const totalPages = Math.max(1, Math.ceil(visibleMembers / PER_PAGE));
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const paginatedMembers = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredMembers.slice(start, start + PER_PAGE);
  }, [filteredMembers, currentPage]);

  const formatDate = (value) => {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleDateString('vi-VN');
    } catch {
      return '—';
    }
  };

  const getRoleBadge = (isAdmin) => {
    if (isAdmin) {
      return {
        label: 'Admin',
        className: 'mem-role mem-role-admin'
      };
    }
    return {
      label: 'User',
      className: 'mem-role mem-role-user'
    };
  };

  const getInitial = (name, email) => {
    if (name && name.trim().length > 0) return name.trim()[0].toUpperCase();
    if (email && email.trim().length > 0) return email.trim()[0].toUpperCase();
    return 'M';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleViewMember = (member) => {
    setSelectedMember(member);
  };

  return (
    <>
      <style>{`
        :root {
          --pastel-pink: ${PASTEL_PINK};
          --pastel-mint: ${PASTEL_MINT};
          --pale-gold: ${PALE_GOLD};
          --soft-gold: ${SOFT_GOLD};
          --admin-badge: #E0F2FE;
          --admin-text: #0369A1;
          --user-badge: #F0FDF4;
          --user-text: #15803D;
        }
        .ad-wrap {
          display: flex;
          height: 100vh;
          font-family: 'Montserrat', sans-serif;
          color: #1e293b;
          overflow: hidden;
          background: linear-gradient(135deg, var(--pastel-pink) 0%, #ffffff 50%, var(--pastel-mint) 100%);
        }
        .ad-sidebar {
          width: 280px;
          height: 100%;
          flex-shrink: 0;
          background: linear-gradient(180deg, #ffffff 0%, ${PASTEL_PINK} 100%);
          border-right: 1px solid rgba(212,175,55,0.12);
          display: none;
          flex-direction: column;
        }
        @media (min-width: 1024px) {
          .ad-sidebar { display: flex; }
        }
        .ad-sidebar-inner {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .ad-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 2.5rem;
        }
        .ad-brand-icon {
          font-size: 1.9rem;
          color: ${PALE_GOLD};
        }
        .ad-brand-t {
          font-family: 'Playfair Display', serif;
          font-size: 1.1rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #0f172a;
        }
        .ad-brand-st {
          font-size: 8px;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          color: ${PALE_GOLD};
          margin-top: -2px;
          font-weight: 700;
        }
        .ad-nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .ad-nav-a {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }
        .ad-nav-a:hover {
          background: rgba(255,255,255,0.6);
          color: ${PALE_GOLD};
        }
        .ad-nav-a.active {
          background: #fff;
          color: ${PALE_GOLD};
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
          border: 1px solid rgba(212,175,55,0.15);
        }
        .ad-nav-a .material-symbols-outlined { font-size: 1.25rem; }
        .ad-nav-label {
          padding: 2rem 0 0.5rem 1rem;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: #94a3b8;
        }
        .ad-nav-a.logout:hover {
          color: #ef4444;
          background: rgba(239,68,68,0.08);
        }
        .ad-sidebar-bottom {
          margin-top: auto;
          padding-top: 2rem;
        }
        .ad-main {
          flex: 1;
          height: 100%;
          overflow-y: auto;
          background: transparent;
        }
        .ad-main::-webkit-scrollbar { width: 4px; }
        .ad-main::-webkit-scrollbar-track { background: transparent; }
        .ad-main::-webkit-scrollbar-thumb {
          background: ${PALE_GOLD};
          border-radius: 10px;
        }
        .ad-header {
          position: sticky;
          top: 0;
          z-index: 10;
          height: 5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          background: rgba(255,255,255,0.88);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(212,175,55,0.12);
        }
        .ad-header-t {
          font-family: 'Playfair Display', serif;
          font-size: 1.4rem;
          color: #0f172a;
        }
        .ad-header-st {
          font-size: 0.75rem;
          color: #64748b;
          letter-spacing: 0.05em;
        }
        .ad-header-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .ad-noti {
          position: relative;
          color: #94a3b8;
          cursor: pointer;
        }
        .ad-noti .material-symbols-outlined { font-size: 1.5rem; }
        .ad-noti-dot {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          background: #f87171;
          border-radius: 50%;
          border: 2px solid #fff;
        }
        .ad-vr { width: 1px; height: 2rem; background: #e2e8f0; }
        .ad-user {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
          cursor: pointer;
        }
        .ad-user-t { text-align: right; }
        .ad-user-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
          line-height: 2.5rem;
        }
        .ad-avatar {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid ${PALE_GOLD};
        }
        .ad-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .ad-user-menu {
          position: absolute;
          top: 3.1rem;
          right: 0;
          min-width: 210px;
          background: #fff;
          border-radius: 0.9rem;
          box-shadow: 0 18px 40px -20px rgba(15,23,42,0.45);
          border: 1px solid #e2e8f0;
          padding: 0.4rem;
          z-index: 20;
        }
        .ad-user-menu-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.55rem 0.7rem;
          font-size: 0.8rem;
          color: #0f172a;
          border-radius: 0.6rem;
          text-decoration: none;
          background: transparent;
          border: none;
          text-align: left;
          cursor: pointer;
        }
        .ad-user-menu-item .material-symbols-outlined { font-size: 1.1rem; color: #94a3b8; }
        .ad-user-menu-item:hover { background: #f8fafc; }
        .ad-user-menu-item.danger { color: #b91c1c; }
        @media (max-width: 640px) { .ad-user-t { display: none; } }
        .mem-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 1.25rem;
        }
        .mem-search {
          position: relative;
        }
        .mem-search-input {
          padding: 0.55rem 0.9rem 0.55rem 2.2rem;
          border-radius: 999px;
          border: none;
          font-size: 0.8rem;
          background: rgba(148,163,184,0.08);
          width: 15rem;
          outline: none;
        }
        .mem-search-input:focus {
          box-shadow: 0 0 0 1px rgba(212,175,55,0.4);
          background: rgba(255,255,255,0.9);
        }
        .mem-search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 1.1rem;
        }
        .mem-btn-add {
          background: ${PALE_GOLD};
          color: #fff;
          border-radius: 999px;
          padding: 0.6rem 1.5rem;
          border: none;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          cursor: pointer;
          box-shadow: 0 10px 24px -12px rgba(184,134,11,0.55);
        }
        .mem-btn-add:hover {
          background: #B8860B;
        }
        .ad-content {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        .mem-msg {
          font-size: 0.85rem;
          color: #b91c1c;
        }
        .mem-msg.ok {
          color: #16a34a;
        }
        .mem-cards {
          display: grid;
          grid-template-columns: repeat(1,minmax(0,1fr));
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .mem-cards {
            grid-template-columns: repeat(3,minmax(0,1fr));
          }
        }
        .mem-card {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(20px);
          border-radius: 1.4rem;
          padding: 1.4rem 1.5rem;
          border: 1px solid rgba(255,255,255,0.5);
          box-shadow: 0 8px 32px 0 rgba(15,23,42,0.06);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .mem-card-label {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: #94a3b8;
          margin-bottom: 0.2rem;
        }
        .mem-card-value {
          font-family: 'Playfair Display', serif;
          font-size: 1.8rem;
          color: #0f172a;
        }
        .mem-card-icon {
          width: 3rem;
          height: 3rem;
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--soft-gold);
        }
        .mem-card-icon.gold {
          background: var(--pastel-pink);
        }
        .mem-card-icon.green {
          background: var(--pastel-mint);
        }
        .mem-panel {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(18px);
          border-radius: 1.8rem;
          border: 1px solid rgba(255,255,255,0.5);
          box-shadow: 0 10px 32px -16px rgba(15,23,42,0.5);
          overflow: hidden;
        }
        .mem-table-wrap {
          overflow-x: auto;
        }
        .mem-table-wrap::-webkit-scrollbar {
          height: 4px;
        }
        .mem-table-wrap::-webkit-scrollbar-thumb {
          background: ${PALE_GOLD};
          border-radius: 10px;
        }
        .mem-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8rem;
        }
        .mem-table thead {
          background: rgba(248,250,252,0.9);
          border-bottom: 1px solid #e2e8f0;
        }
        .mem-table th {
          padding: 1.1rem 1.5rem;
          text-align: left;
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #94a3b8;
          white-space: nowrap;
        }
        .mem-table th:last-child {
          text-align: right;
        }
        .mem-table td {
          padding: 1rem 1.5rem;
          border-top: 1px solid rgba(226,232,240,0.8);
          vertical-align: middle;
        }
        .mem-table tbody tr:hover {
          background: rgba(255,255,255,0.65);
        }
        .mem-user {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .mem-avatar {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 999px;
          background: #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
          font-weight: 700;
          color: #475569;
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 1px rgba(148,163,184,0.4);
        }
        .mem-user-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
        }
        .mem-user-sub {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #94a3b8;
        }
        .mem-email {
          font-size: 0.8rem;
          color: #475569;
        }
        .mem-role {
          display: inline-flex;
          padding: 0.3rem 0.9rem;
          border-radius: 999px;
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.18em;
        }
        .mem-role-admin {
          background: var(--admin-badge);
          color: var(--admin-text);
        }
        .mem-role-user {
          background: var(--user-badge);
          color: var(--user-text);
        }
        .mem-date {
          font-size: 0.8rem;
          color: #64748b;
        }
        .mem-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.4rem;
          opacity: 0;
          transition: opacity 0.15s;
        }
        .mem-table tbody tr:hover .mem-actions {
          opacity: 1;
        }
        .mem-icon-btn {
          width: 2rem;
          height: 2rem;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #9ca3af;
          box-shadow: 0 2px 6px -2px rgba(15,23,42,0.26);
        }
        .mem-icon-btn:hover {
          color: ${PALE_GOLD};
        }
        .mem-icon-btn.delete:hover {
          color: #ef4444;
        }
        .mem-footer {
          padding: 0.95rem 1.5rem;
          background: rgba(248,250,252,0.9);
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
        }
        .mem-footer-text {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: #94a3b8;
        }
        .mem-pagination {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .mem-page-btn {
          width: 2rem;
          height: 2rem;
          border-radius: 0.5rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          color: #64748b;
        }
        .mem-page-btn.active {
          border-color: ${PALE_GOLD};
          background: ${PALE_GOLD};
          color: #ffffff;
        }
        .mem-page-btn:hover:not(.active) {
          border-color: ${PALE_GOLD};
          color: ${PALE_GOLD};
        }
        @media (max-width: 640px) {
          .mem-toolbar {
            gap: 0.75rem;
          }
          .mem-search-input {
            width: 9rem;
          }
        }
        .mem-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15,23,42,0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          z-index: 100;
        }
        .mem-modal-panel {
          max-width: 40rem;
          width: 100%;
          background: #ffffff;
          border-radius: 2.5rem;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 60px -30px rgba(15,23,42,0.8);
        }
        @media (min-width: 768px) {
          .mem-modal-panel {
            flex-direction: row;
          }
        }
        .mem-modal-left {
          padding: 2.5rem;
          background: #FDFBF7;
          border-right: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        @media (min-width: 768px) {
          .mem-modal-left { width: 40%; }
        }
        .mem-modal-left h2 {
          font-family: 'Playfair Display', serif;
          font-size: 1.4rem;
          margin: 0.75rem 0 0.25rem 0;
        }
        .mem-modal-left p {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: #94a3b8;
          margin: 0;
        }
        .mem-modal-avatar {
          width: 4rem;
          height: 4rem;
          border-radius: 999px;
          background: #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          font-weight: 700;
          color: #475569;
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 1px rgba(148,163,184,0.4);
          margin-bottom: 0.75rem;
        }
        .mem-modal-right {
          padding: 2rem;
        }
        @media (min-width: 768px) {
          .mem-modal-right { width: 60%; padding: 2.5rem; }
        }
        .mem-modal-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        @media (min-width: 640px) {
          .mem-modal-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
        .mem-modal-field-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: #94a3b8;
          margin-bottom: 0.25rem;
        }
        .mem-modal-field-value {
          font-size: 0.9rem;
          color: #0f172a;
        }
        .mem-modal-actions {
          margin-top: 1.5rem;
          display: flex;
          justify-content: flex-end;
        }
        .mem-modal-close {
          padding: 0.7rem 1.6rem;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          cursor: pointer;
        }
        .mem-modal-close:hover { background: #f8fafc; }
      `}</style>

      <div className="ad-wrap">
        <aside className="ad-sidebar">
          <div className="ad-sidebar-inner">
            <div className="ad-brand">
              <span className="material-symbols-outlined ad-brand-icon">diamond</span>
              <div>
                <div className="ad-brand-t">Luxury Perfume</div>
                <div className="ad-brand-st">Admin Portal</div>
              </div>
            </div>
            <nav className="ad-nav">
              <Link to="/admin/dashboard" className="ad-nav-a">
                <span className="material-symbols-outlined">dashboard</span>
                Dashboard
              </Link>
              <Link to="/admin/perfume/add" className="ad-nav-a">
                <span className="material-symbols-outlined">inventory_2</span>
                Quản lý Nước hoa
              </Link>
              <Link to="/admin/brands" className="ad-nav-a">
                <span className="material-symbols-outlined">loyalty</span>
                Quản lý Thương hiệu
              </Link>
              <Link to="/admin/members" className="ad-nav-a active">
                <span className="material-symbols-outlined">group</span>
                Quản lý Thành viên
              </Link>
            </nav>
            <div className="ad-sidebar-bottom">
              <Link to="/" className="ad-nav-a">
                <span className="material-symbols-outlined">arrow_back</span>
                Quay lại trang chủ
              </Link>
            </div>
          </div>
        </aside>

        <main className="ad-main">
          <header className="ad-header">
            <div>
              <h1 className="ad-header-t">Quản lý thành viên</h1>
              <p className="ad-header-st">
                Theo dõi tài khoản và vai trò của các thành viên trong hệ thống
              </p>
            </div>
            <div className="ad-header-right" ref={userMenuRef}>
              <div className="ad-vr" />
              <div className="ad-user" onClick={() => setUserMenuOpen((prev) => !prev)}>
                <div className="ad-user-t">
                  <p className="ad-user-name">{user?.name || 'Administrator'}</p>
                </div>
                <div className="ad-avatar">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1X6G4Wyx3buWlsNDwSUL4v98snJaXI7STO3zw-O5zhw9EmL_91KZKUWjOlvry-esbdnm8_XvCtB2XHw-SJQW1gePKuOiULEEjngiEHVk5GdwiIx4kzcMjzacBVcwdbCflaDDni5zRTgiArmgTBp2KHqbYMDMUtRnvpovUhG5icKFs_ZpwYfqHf_cGzTE7_SvD0MyNhPd5_sT1cDobNWxEBA4_iAzheHsTMWiSDDAR42HkJWris8XKdMnLBuDFZ5YKeheVBHW65dA"
                    alt="Admin"
                  />
                </div>
                {userMenuOpen && (
                  <div className="ad-user-menu">
                    <Link
                      to="/profile"
                      className="ad-user-menu-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <span className="material-symbols-outlined">person</span>
                      <span>Thông tin</span>
                    </Link>
                    <button
                      type="button"
                      className="ad-user-menu-item danger"
                      onClick={handleLogout}
                    >
                      <span className="material-symbols-outlined">logout</span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="ad-content">
            <div className="mem-toolbar">
              <div className="mem-search">
                <span className="material-symbols-outlined mem-search-icon">search</span>
                <input
                  type="text"
                  className="mem-search-input"
                  placeholder="Tìm theo tên, email, số điện thoại..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {message && (
              <p className={`mem-msg ${message.includes('✅') ? 'ok' : ''}`}>{message}</p>
            )}

            <section className="mem-panel">
              <div className="mem-table-wrap">
                <table className="mem-table">
                  <thead>
                    <tr>
                      <th>Tên thành viên</th>
                      <th>Email</th>
                      <th>Số điện thoại</th>
                      <th style={{ textAlign: 'center' }}>Vai trò</th>
                      <th>Ngày tham gia</th>
                      <th style={{ textAlign: 'right' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedMembers.map((m) => {
                      const role = getRoleBadge(m.isAdmin);
                      const phone = m.phone || m.phoneNumber || m.phone_number || '—';
                      return (
                        <tr key={m._id}>
                          <td>
                            <div className="mem-user">
                              <div className="mem-avatar">
                                {getInitial(m.name, m.email)}
                              </div>
                              <div>
                                <p className="mem-user-name">{m.name || 'Không tên'}</p>
                                <p className="mem-user-sub">
                                  {m.isAdmin ? 'Quản trị viên' : 'Thành viên'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="mem-email">{m.email}</span>
                          </td>
                          <td>
                            <span className="mem-email">{phone}</span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={role.className}>{role.label}</span>
                          </td>
                          <td>
                            <span className="mem-date">{formatDate(m.createdAt)}</span>
                          </td>
                          <td>
                            <div className="mem-actions">
                              <button
                                type="button"
                                className="mem-icon-btn"
                                title="Xem chi tiết"
                                onClick={() => handleViewMember(m)}
                              >
                                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                  visibility
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {visibleMembers === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          style={{
                            padding: '1.5rem',
                            textAlign: 'center',
                            fontSize: 12,
                            color: '#94a3b8'
                          }}
                        >
                          Không tìm thấy thành viên phù hợp với từ khoá hiện tại.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mem-footer">
                <p className="mem-footer-text">
                  Hiển thị {visibleMembers === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1}
                  –
                  {Math.min(currentPage * PER_PAGE, visibleMembers)} trên tổng số {visibleMembers} thành viên
                  {visibleMembers !== totalMembers && search && ` (lọc từ ${totalMembers})`}
                </p>
                {totalPages > 1 && (
                  <div className="mem-pagination">
                    <button
                      type="button"
                      className="mem-page-btn"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        chevron_left
                      </span>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        type="button"
                        className={`mem-page-btn ${currentPage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="mem-page-btn"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        chevron_right
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
      {selectedMember && (
        <div
          className="mem-modal-overlay"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="mem-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mem-modal-left">
              <div className="mem-modal-avatar">
                {getInitial(selectedMember.name, selectedMember.email)}
              </div>
              <h2>{selectedMember.name || 'Không tên'}</h2>
              <p>{selectedMember.isAdmin ? 'Quản trị viên' : 'Thành viên'}</p>
            </div>
            <div className="mem-modal-right">
              <div className="mem-modal-grid">
                <div>
                  <div className="mem-modal-field-label">Email</div>
                  <div className="mem-modal-field-value">{selectedMember.email || '—'}</div>
                </div>
                <div>
                  <div className="mem-modal-field-label">Số điện thoại</div>
                  <div className="mem-modal-field-value">
                    {selectedMember.phone || selectedMember.phoneNumber || selectedMember.phone_number || '—'}
                  </div>
                </div>
                <div>
                  <div className="mem-modal-field-label">Vai trò</div>
                  <div className="mem-modal-field-value">
                    {selectedMember.isAdmin ? 'Admin' : 'User'}
                  </div>
                </div>
                <div>
                  <div className="mem-modal-field-label">Ngày tham gia</div>
                  <div className="mem-modal-field-value">
                    {formatDate(selectedMember.createdAt)}
                  </div>
                </div>
              </div>
              <div className="mem-modal-actions">
                <button
                  type="button"
                  className="mem-modal-close"
                  onClick={() => setSelectedMember(null)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminMembers;

