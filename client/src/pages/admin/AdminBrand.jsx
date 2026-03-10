import React, { useEffect, useMemo, useState, useRef } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const SOFT_GOLD = '#FDFBF7';

const AdminBrand = () => {
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    brandName: '',
    country: '',
    description: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const PER_PAGE = 10;

  const fetchBrands = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/brands', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBrands(res.data || []);
    } catch (err) {
      setMessage('Không thể tải danh sách thương hiệu');
      console.error('Lỗi khi tải thương hiệu:', err);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/brands/${editingId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage('✅ Đã cập nhật thương hiệu');
      } else {
        await axios.post('http://localhost:5000/api/brands', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage('✅ Đã thêm thương hiệu');
      }
      setFormData({ brandName: '', country: '', description: '' });
      setEditingId(null);
      setShowAddForm(false);
      fetchBrands();
    } catch (err) {
      if (err.response) {
        const data = err.response.data || {};
        const main = data.error || data.message || '';
        const details = data.details || '';
        let combined = '';
        if (main && details && main !== details) combined = `${main}: ${details}`;
        else combined = main || details || 'Thao tác thất bại';
        setMessage(`❌ ${combined}`);
      } else if (err.request) {
        setMessage('❌ Không thể kết nối đến server');
      } else {
        setMessage('❌ Lỗi khi gửi yêu cầu');
      }
      console.error('Brand submit error:', err);
    }
  };

  const handleEdit = (brand) => {
    setFormData({
      brandName: brand.brandName || '',
      country: brand.country || '',
      description: brand.description || ''
    });
    setEditingId(brand._id);
    setShowAddForm(false);
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({ brandName: '', country: '', description: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá thương hiệu này?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/brands/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('✅ Đã xoá thương hiệu');
      setEditingId(null);
      setFormData({ brandName: '', country: '', description: '' });
      fetchBrands();
    } catch (err) {
      const serverMsg = err.response?.data?.error || err.response?.data?.message;
      setMessage(`❌ ${serverMsg || 'Xoá thất bại'}`);
      console.error('Delete brand error:', err.response?.data || err.message);
    }
  };

  const filteredBrands = useMemo(() => {
    if (!search) return brands;
    const q = search.toLowerCase();
    return brands.filter((b) => {
      const name = (b.brandName || '').toLowerCase();
      const country = (b.country || '').toLowerCase();
      return name.includes(q) || country.includes(q);
    });
  }, [brands, search]);

  const totalBrands = brands.length;
  const totalFiltered = filteredBrands.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PER_PAGE));
  const paginatedBrands = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredBrands.slice(start, start + PER_PAGE);
  }, [filteredBrands, currentPage]);
  const startItem = totalFiltered === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
  const endItem = Math.min(currentPage * PER_PAGE, totalFiltered);

  return (
    <>
      <style>{`
        :root {
          --pastel-pink: ${PASTEL_PINK};
          --pastel-mint: ${PASTEL_MINT};
          --pale-gold: ${PALE_GOLD};
          --soft-gold: ${SOFT_GOLD};
        }
        .ad-wrap {
          display: flex;
          height: 100vh;
          font-family: 'Montserrat', sans-serif;
          color: #1e293b;
          background: #f9fafb;
          overflow: hidden;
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
          background: #f8fafc;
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
          padding: 0 2.5rem;
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(212,175,55,0.12);
        }
        .ad-header-t {
          font-family: 'Playfair Display', serif;
          font-size: 1.4rem;
          color: #0f172a;
        }
        .ad-header-st {
          font-size: 0.8rem;
          color: #64748b;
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
        .ad-user-role { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: ${PALE_GOLD}; }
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
        .brand-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 0.75rem;
        }
        .brand-search {
          position: relative;
          flex: 1;
          min-width: 12rem;
        }
        .brand-search-input {
          padding: 0.55rem 0.9rem 0.55rem 2.2rem;
          border-radius: 999px;
          border: none;
          font-size: 0.8rem;
          background: rgba(148,163,184,0.08);
          width: 100%;
          outline: none;
        }
        .brand-search-input:focus {
          background: #ffffff;
          box-shadow: 0 0 0 1px rgba(212,175,55,0.4);
        }
        .brand-search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 1.1rem;
        }
        .ad-content {
          padding: 1rem 2.5rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .brand-msg {
          font-size: 0.85rem;
        }
        .brand-msg.ok { color: #16a34a; }
        .brand-msg.err { color: #b91c1c; }
        .brand-top {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        @media (min-width: 768px) {
          .brand-top {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }
        .brand-top-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.6rem;
          color: #0f172a;
        }
        .brand-top-sub {
          font-size: 0.85rem;
          color: #64748b;
        }
        .brand-count {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: #94a3b8;
        }
        .brand-form {
          margin-top: 1rem;
          background: #ffffff;
          border-radius: 1.5rem;
          padding: 1.5rem 1.75rem;
          border: 1px solid #e5e7eb;
          box-shadow: 0 18px 40px -24px rgba(15,23,42,0.35);
        }
        .brand-form-grid {
          display: grid;
          grid-template-columns: repeat(1,minmax(0,1fr));
          gap: 1rem;
        }
        @media (min-width: 768px) {
          .brand-form-grid {
            grid-template-columns: repeat(3,minmax(0,1fr));
          }
        }
        .brand-field {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          font-size: 0.8rem;
        }
        .brand-label {
          font-weight: 600;
          color: #475569;
        }
        .brand-input,
        .brand-textarea {
          border-radius: 0.8rem;
          border: 1px solid #e2e8f0;
          padding: 0.55rem 0.75rem;
          font-size: 0.8rem;
          outline: none;
          background: #ffffff;
        }
        .brand-input:focus,
        .brand-textarea:focus {
          border-color: ${PALE_GOLD};
          box-shadow: 0 0 0 1px rgba(212,175,55,0.25);
        }
        .brand-textarea {
          min-height: 60px;
          resize: vertical;
        }
        .brand-form-actions {
          margin-top: 1.25rem;
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
        }
        .brand-btn-secondary {
          padding: 0.6rem 1.2rem;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          cursor: pointer;
        }
        .brand-btn-secondary:hover {
          background: #f8fafc;
        }
        .brand-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.6rem 1.4rem;
          border-radius: 999px;
          border: none;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          background: ${PALE_GOLD};
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 10px 25px -10px rgba(184, 134, 11, 0.5);
        }
        .brand-btn-primary:hover {
          background: #B8860B;
        }
        .brand-btn-danger {
          padding: 0.6rem 1.2rem;
          border-radius: 999px;
          border: 1px solid #fecaca;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }
        .brand-btn-danger:hover {
          background: #fee2e2;
        }
        .ad-panel {
          background: #ffffff;
          padding: 1.8rem 1.9rem;
          border-radius: 1.75rem;
          box-shadow: 0 16px 40px -24px rgba(15,23,42,0.45);
          border: 1px solid #e5e7eb;
        }
        .ad-panel-h {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .ad-panel-t {
          font-family: 'Playfair Display', serif;
          font-size: 1.25rem;
          color: #0f172a;
        }
        .ad-panel-st {
          font-size: 0.8rem;
          color: #94a3b8;
        }
        .brand-panel-actions {
          display: flex;
          gap: 0.5rem;
        }
        .brand-chip-btn {
          padding: 0.4rem 0.9rem;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          background: #f9fafb;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          cursor: pointer;
        }
        .brand-chip-btn:hover {
          background: #ffffff;
        }
        .ad-table-wrap {
          overflow-x: auto;
        }
        .ad-table-wrap::-webkit-scrollbar {
          height: 4px;
        }
        .ad-table-wrap::-webkit-scrollbar-thumb {
          background: ${PALE_GOLD};
          border-radius: 10px;
        }
        .ad-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8rem;
        }
        .ad-table thead {
          background: #f8fafc;
          border-bottom: 1px solid #e5e7eb;
        }
        .ad-table th {
          padding: 1rem 1.25rem;
          text-align: left;
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #94a3b8;
          white-space: nowrap;
        }
        .ad-table th:last-child {
          text-align: right;
        }
        .ad-table td {
          padding: 0.95rem 1.25rem;
          border-top: 1px solid rgba(226,232,240,0.9);
          vertical-align: middle;
        }
        .ad-table tbody tr:hover {
          background: rgba(248,250,252,0.9);
        }
        .brand-name-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .brand-avatar {
          width: 2.2rem;
          height: 2.2rem;
          border-radius: 0.9rem;
          background: var(--pastel-pink);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 700;
          color: #b45309;
        }
        .brand-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
        }
        .brand-country {
          font-size: 0.8rem;
          color: #64748b;
        }
        .brand-desc {
          font-size: 0.8rem;
          color: #4b5563;
        }
        .brand-status {
          display: inline-flex;
          align-items: center;
          padding: 0.3rem 0.8rem;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.14em;
        }
        .brand-status-active {
          background: #ecfdf5;
          color: #16a34a;
        }
        .brand-status-inactive {
          background: #fef9c3;
          color: #b45309;
        }
        .brand-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.4rem;
          opacity: 0;
          transition: opacity 0.15s;
        }
        .ad-table tbody tr:hover .brand-actions {
          opacity: 1;
        }
        .brand-icon-btn {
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
          box-shadow: 0 2px 6px -2px rgba(15,23,42,0.25);
        }
        .brand-icon-btn:hover {
          color: ${PALE_GOLD};
        }
        .brand-icon-btn.delete:hover {
          color: #ef4444;
        }
        .brand-footer {
          padding: 0.95rem 1.25rem;
          border-top: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          background: #f9fafb;
        }
        .brand-footer-text {
          font-size: 0.7rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.18em;
        }
        .brand-footer-pages {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .brand-page-btn {
          width: 2rem;
          height: 2rem;
          border-radius: 0.75rem;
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
        .brand-page-btn.active {
          background: ${PALE_GOLD};
          color: #ffffff;
          border-color: ${PALE_GOLD};
        }
        .brand-page-btn:hover:not(.active):not(:disabled) {
          border-color: ${PALE_GOLD};
          color: ${PALE_GOLD};
        }
        .brand-page-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        @media (max-width: 640px) {
          .brand-search {
            max-width: none;
            min-width: 0;
          }
        }
        .brand-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 1.5rem;
          overflow-y: auto;
        }
        .brand-modal-panel {
          max-width: 36rem;
          width: 100%;
          background: #fff;
          border-radius: 40px;
          overflow: hidden;
          box-shadow: 0 20px 50px -12px rgba(0,0,0,0.08);
          display: flex;
          flex-direction: column;
        }
        @media (min-width: 768px) {
          .brand-modal-panel { flex-direction: row; max-width: 42rem; }
        }
        .brand-modal-left {
          padding: 2.5rem;
          background: #FDFBF7;
          border-right: 1px solid #f1f5f9;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        @media (min-width: 768px) { .brand-modal-left { width: 38%; } }
        .brand-modal-left .material-symbols-outlined { font-size: 3rem; color: ${PALE_GOLD}; }
        .brand-modal-left h2 { font-family: 'Playfair Display', serif; font-size: 1.35rem; font-weight: 700; color: #0f172a; margin: 0.5rem 0 0 0; }
        .brand-modal-left p { font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; margin: 0.25rem 0 0 0; }
        .brand-modal-right { padding: 2rem; }
        @media (min-width: 768px) { .brand-modal-right { width: 62%; } }
        .brand-modal-right .brand-field { margin-bottom: 1.25rem; }
        .brand-modal-right .brand-label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-bottom: 0.4rem; }
        .brand-modal-right .brand-input { width: 100%; padding: 0.75rem 1rem; border: 1px solid #e2e8f0; border-radius: 1rem; font-size: 0.875rem; }
        .brand-modal-right .brand-input:focus { outline: none; border-color: ${PALE_GOLD}; box-shadow: 0 0 0 2px rgba(212,175,55,0.15); }
        .brand-modal-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; margin-top: 1.5rem; }
        .brand-modal-actions .brand-btn-primary { padding: 0.75rem 1.5rem; border-radius: 1rem; font-size: 11px; }
        .brand-modal-actions .brand-btn-secondary { padding: 0.75rem 1.5rem; border-radius: 1rem; font-size: 11px; }
        .brand-modal-actions .brand-btn-danger { padding: 0.75rem 1.25rem; border-radius: 1rem; font-size: 11px; }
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
              <Link to="/admin/brands" className="ad-nav-a active">
                <span className="material-symbols-outlined">loyalty</span>
                Quản lý Thương hiệu
              </Link>
              <Link to="/admin/members" className="ad-nav-a">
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
              <h1 className="ad-header-t">Quản lý thương hiệu</h1>
              <p className="ad-header-st">
                Theo dõi và cập nhật danh sách thương hiệu nước hoa trong hệ thống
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
                    <Link to="/profile" className="ad-user-menu-item" onClick={() => setUserMenuOpen(false)}>
                      <span className="material-symbols-outlined">person</span>
                      <span>Thông tin</span>
                    </Link>
                    <button type="button" className="ad-user-menu-item danger" onClick={handleLogout}>
                      <span className="material-symbols-outlined">logout</span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="ad-content">
            <div className="brand-toolbar">
              <div className="brand-search">
                <span className="material-symbols-outlined brand-search-icon">search</span>
                <input
                  type="text"
                  className="brand-search-input"
                  placeholder="Tìm kiếm theo tên, quốc gia..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="brand-btn-primary"
                onClick={() => {
                  setShowAddForm(true);
                  setEditingId(null);
                  setFormData({ brandName: '', country: '', description: '' });
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
                Thêm thương hiệu
              </button>
            </div>

            {message && (
              <p
                className={`brand-msg ${
                  message.includes('✅') ? 'ok' : 'err'
                }`}
              >
                {message}
              </p>
            )}

            {showAddForm && !editingId && (
              <section className="brand-form">
                <form onSubmit={handleSubmit}>
                  <div className="brand-form-grid">
                    <div className="brand-field">
                      <label className="brand-label">Tên thương hiệu *</label>
                      <input
                        className="brand-input"
                        type="text"
                        name="brandName"
                        value={formData.brandName}
                        onChange={handleChange}
                        placeholder="Ví dụ: Dior, Chanel..."
                        required
                      />
                    </div>
                    <div className="brand-field">
                      <label className="brand-label">Quốc gia</label>
                      <input
                        className="brand-input"
                        type="text"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        placeholder="Pháp, Ý, Mỹ..."
                      />
                    </div>
                    <div className="brand-field">
                      <label className="brand-label">Mô tả ngắn</label>
                      <input
                        className="brand-input"
                        type="text"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Thương hiệu niche cao cấp..."
                      />
                    </div>
                  </div>
                  <div className="brand-form-actions">
                    <button
                      type="button"
                      className="brand-btn-secondary"
                      onClick={handleCancelForm}
                    >
                      Hủy
                    </button>
                    <button type="submit" className="brand-btn-primary">
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
                      Thêm thương hiệu mới
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="ad-panel">
              <div className="ad-panel-h">
                <div>
                  <h3 className="ad-panel-t">Danh sách thương hiệu</h3>
                  <p className="ad-panel-st">
                    Tổng quan chi tiết các thương hiệu đang hợp tác.
                  </p>
                </div>
              </div>
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>Tên thương hiệu</th>
                      <th>Quốc gia</th>
                      <th style={{ textAlign: 'right' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedBrands.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <p className="brand-name">{b.brandName}</p>
                        </td>
                        <td>
                          <span className="brand-country">
                            {b.country || '—'}
                          </span>
                        </td>
                        <td>
                          <div className="brand-actions">
                            <button
                              type="button"
                              className="brand-icon-btn"
                              title="Chỉnh sửa thương hiệu"
                              onClick={() => handleEdit(b)}
                            >
                              <span
                                className="material-symbols-outlined"
                                style={{ fontSize: 18 }}
                              >
                                edit
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {paginatedBrands.length === 0 && (
                      <tr>
                        <td
                          colSpan={3}
                          style={{
                            padding: '1.5rem',
                            textAlign: 'center',
                            fontSize: 12,
                            color: '#94a3b8'
                          }}
                        >
                          Không tìm thấy thương hiệu phù hợp với từ khoá hiện tại.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="brand-footer">
                <p className="brand-footer-text">
                  Hiển thị {startItem}–{endItem} trong tổng số {totalFiltered} thương hiệu
                  {totalFiltered !== totalBrands && search && ` (lọc từ ${totalBrands})`}
                </p>
                <div className="brand-footer-pages">
                  <button
                    type="button"
                    className="brand-page-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_left</span>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`brand-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="brand-page-btn"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_right</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {editingId && (
        <div
          className="brand-modal-overlay"
          onClick={handleCancelForm}
        >
          <div
            className="brand-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="brand-modal-left">
              <span className="material-symbols-outlined">edit_note</span>
              <h2>Chỉnh sửa thương hiệu</h2>
              <p>Quản lý thương hiệu nước hoa</p>
            </div>
            <div className="brand-modal-right">
              <form onSubmit={handleSubmit}>
                <div className="brand-field">
                  <label className="brand-label">Tên thương hiệu *</label>
                  <input
                    className="brand-input"
                    type="text"
                    name="brandName"
                    value={formData.brandName}
                    onChange={handleChange}
                    placeholder="Ví dụ: Dior, Chanel..."
                    required
                  />
                </div>
                <div className="brand-field">
                  <label className="brand-label">Quốc gia</label>
                  <input
                    className="brand-input"
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="Pháp, Ý, Mỹ..."
                  />
                </div>
                <div className="brand-field">
                  <label className="brand-label">Mô tả ngắn</label>
                  <input
                    className="brand-input"
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Thương hiệu niche cao cấp..."
                  />
                </div>
                {message && (
                  <p className={`brand-msg ${message.includes('✅') ? 'ok' : 'err'}`} style={{ marginTop: '0.75rem' }}>
                    {message}
                  </p>
                )}
                <div className="brand-modal-actions">
                  <button type="submit" className="brand-btn-primary">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>save</span>
                    Cập nhật thương hiệu
                  </button>
                  <button type="button" className="brand-btn-secondary" onClick={handleCancelForm}>
                    Hủy bỏ
                  </button>
                  <button
                    type="button"
                    className="brand-btn-danger"
                    onClick={() => handleDelete(editingId)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                    Xóa thương hiệu
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminBrand;

