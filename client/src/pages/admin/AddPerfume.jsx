import React, { useEffect, useMemo, useState, useRef } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { createPerfume, deletePerfume, getAllPerfumes, getPerfumeById, updatePerfume } from '../../api/perfume';
import LuxuryEditPerfumeForm from '../../components/admin/LuxuryEditPerfumeForm';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const SOFT_GOLD = '#FDFBF7';
const DEEP_GOLD = '#B8860B';

const AddPerfume = () => {
  const navigate = useNavigate();
  const [perfumes, setPerfumes] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState({
    brand: 'all',
    concentration: 'all',
    search: ''
  });
  const [formData, setFormData] = useState({
    perfumeName: '',
    uri: '',
    price: '',
    concentration: '',
    description: '',
    ingredients: '',
    volume: '',
    targetAudience: '',
    brand: ''
  });
  const [showCreate, setShowCreate] = useState(false);
  const [editingPerfumeId, setEditingPerfumeId] = useState(null);
  const [editFormData, setEditFormData] = useState(null);
  const [editMessage, setEditMessage] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const userMenuRef = useRef(null);
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const PER_PAGE = 10;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, bRes] = await Promise.all([
          getAllPerfumes({}, token),
          axios.get('http://localhost:5000/api/brands', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setPerfumes(pRes.data || []);
        setBrands(bRes.data || []);
      } catch (err) {
        setMessage('Không thể tải dữ liệu nước hoa');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters.search, filters.brand, filters.concentration]);

  useEffect(() => {
    if (!editingPerfumeId) return;
    let cancelled = false;
    setEditMessage('');
    const load = async () => {
      try {
        const [perfumeRes] = await Promise.all([
          getPerfumeById(editingPerfumeId),
          Promise.resolve()
        ]);
        const perfume = perfumeRes.data;
        if (cancelled) return;
        setEditFormData({
          perfumeName: perfume.perfumeName || '',
          uri: perfume.uri || '',
          price: perfume.price ?? '',
          concentration: perfume.concentration || '',
          description: perfume.description || '',
          ingredients: perfume.ingredients || '',
          volume: perfume.volume ?? '',
          targetAudience: perfume.targetAudience || '',
          brand: perfume.brand?._id || perfume.brand || ''
        });
      } catch (err) {
        if (!cancelled) setEditMessage('Không thể tải thông tin sản phẩm');
        console.error(err);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [editingPerfumeId]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchChange = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const refreshPerfumes = async () => {
    try {
      const res = await getAllPerfumes({}, token);
      setPerfumes(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        volume: Number(formData.volume)
      };
      await createPerfume(payload, token);
      setMessage('✅ Thêm nước hoa thành công!');
      setFormData({
        perfumeName: '',
        uri: '',
        price: '',
        concentration: '',
        description: '',
        ingredients: '',
        volume: '',
        targetAudience: '',
        brand: ''
      });
      setShowCreate(false);
      refreshPerfumes();
    } catch (err) {
      const detail = err.response?.data?.details || err.response?.data?.error || err.message;
      setMessage(`❌ Thêm nước hoa thất bại: ${detail}`);
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá nước hoa này?')) return;
    try {
      await deletePerfume(id, token);
      setMessage('✅ Đã xoá nước hoa');
      setPerfumes((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setMessage('❌ Xoá nước hoa thất bại');
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleEdit = (id) => {
    setEditingPerfumeId(id);
  };

  const handleEditSubmit = async () => {
    if (!editingPerfumeId || !editFormData) return;
    setEditLoading(true);
    setEditMessage('');
    try {
      await updatePerfume(editingPerfumeId, editFormData, token);
      setEditMessage('✅ Cập nhật thành công!');
      refreshPerfumes();
      setTimeout(() => {
        setEditingPerfumeId(null);
        setEditFormData(null);
        setEditMessage('');
      }, 1200);
    } catch (err) {
      setEditMessage('❌ Cập nhật thất bại');
      console.error(err);
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditDelete = async () => {
    if (!editingPerfumeId) return;
    if (!window.confirm('Bạn có chắc muốn xoá nước hoa này?')) return;
    try {
      await deletePerfume(editingPerfumeId, token);
      setMessage('✅ Đã xoá nước hoa');
      setEditingPerfumeId(null);
      setEditFormData(null);
      setPerfumes((prev) => prev.filter((p) => p._id !== editingPerfumeId));
    } catch (err) {
      setEditMessage('❌ Xoá thất bại');
      console.error(err);
    }
  };

  const filteredPerfumes = useMemo(() => {
    return perfumes.filter((p) => {
      if (filters.brand !== 'all' && p.brand?._id !== filters.brand) return false;
      if (filters.concentration !== 'all' && p.concentration !== filters.concentration) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const name = (p.perfumeName || '').toLowerCase();
        const brandName = (p.brand?.brandName || '').toLowerCase();
        const conc = (p.concentration || '').toLowerCase();
        if (!name.includes(q) && !brandName.includes(q) && !conc.includes(q)) return false;
      }
      return true;
    });
  }, [perfumes, filters]);

  const total = perfumes.length;
  const totalFiltered = filteredPerfumes.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PER_PAGE));
  const paginatedPerfumes = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredPerfumes.slice(start, start + PER_PAGE);
  }, [filteredPerfumes, currentPage]);
  const startItem = totalFiltered === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
  const endItem = Math.min(currentPage * PER_PAGE, totalFiltered);

  const formatPrice = (value) => {
    if (!value && value !== 0) return '—';
    try {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
      }).format(value);
    } catch {
      return `${value}₫`;
    }
  };

  return (
    <>
      <style>{`
        :root {
          --pastel-pink: ${PASTEL_PINK};
          --pastel-mint: ${PASTEL_MINT};
          --pale-gold: ${PALE_GOLD};
          --soft-gold: ${SOFT_GOLD};
          --deep-gold: ${DEEP_GOLD};
        }
        .ap-wrap {
          display: flex;
          flex: 1;
          height: 100vh;
          overflow: hidden;
          font-family: 'Montserrat', sans-serif;
          color: #0f172a;
          background: linear-gradient(135deg, var(--pastel-pink) 0%, #ffffff 50%, var(--pastel-mint) 100%);
        }
        /* Sidebar dùng chung với Dashboard */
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
        .ad-support {
          margin-top: auto;
          padding: 2rem;
        }
        .ad-support-box {
          background: rgba(255,255,255,0.6);
          padding: 1rem;
          border-radius: 1rem;
          border: 1px solid rgba(212,175,55,0.12);
        }
        .ad-support-t {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: #94a3b8;
          margin-bottom: 0.5rem;
        }
        .ad-support-btn {
          width: 100%;
          padding: 0.5rem;
          background: ${PALE_GOLD};
          color: #fff;
          border: none;
          border-radius: 0.5rem;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          cursor: pointer;
        }
        .ap-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          overflow: auto;
          background: transparent;
        }
        .ap-header {
          position: sticky;
          top: 0;
          flex-shrink: 0;
          z-index: 10;
          height: 5rem;
          min-height: 5rem;
          padding: 0 2.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(212, 175, 55, 0.12);
        }
        .ap-header-left {}
        .ap-header-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.4rem;
          color: #0f172a;
        }
        .ap-header-st {
          font-size: 0.8rem;
          color: #64748b;
        }
        .ap-header-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .ap-noti { position: relative; color: #94a3b8; cursor: pointer; }
        .ap-noti .material-symbols-outlined { font-size: 1.5rem; }
        .ap-noti-dot { position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; background: #f87171; border-radius: 50%; border: 2px solid #fff; }
        .ap-vr { width: 1px; height: 2rem; background: #e2e8f0; }
        .ap-user { display: flex; align-items: center; gap: 0.75rem; position: relative; cursor: pointer; }
        .ap-user-t { text-align: right; }
        .ap-user-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
          line-height: 2.5rem;
        }
        .ap-user-role { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: ${PALE_GOLD}; }
        .ap-avatar { width: 2.5rem; height: 2.5rem; border-radius: 50%; overflow: hidden; border: 2px solid ${PALE_GOLD}; }
        .ap-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .ap-user-menu {
          position: absolute; top: 3.1rem; right: 0; min-width: 210px;
          background: #fff; border-radius: 0.9rem; box-shadow: 0 18px 40px -20px rgba(15,23,42,0.45);
          border: 1px solid #e2e8f0; padding: 0.4rem; z-index: 20;
        }
        .ap-user-menu-item {
          width: 100%; display: flex; align-items: center; gap: 0.5rem;
          padding: 0.55rem 0.7rem; font-size: 0.8rem; color: #0f172a; border-radius: 0.6rem;
          text-decoration: none; background: transparent; border: none; text-align: left; cursor: pointer;
        }
        .ap-user-menu-item .material-symbols-outlined { font-size: 1.1rem; color: #94a3b8; }
        .ap-user-menu-item:hover { background: #f8fafc; }
        .ap-user-menu-item.danger { color: #b91c1c; }
        @media (max-width: 640px) { .ap-user-t { display: none; } }
        .ap-toolbar {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 0.75rem;
        }
        .ap-search {
          position: relative;
          flex: 1;
          min-width: 12rem;
        }
        .ap-search-input {
          padding: 0.55rem 0.9rem 0.55rem 2.2rem;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          font-size: 0.8rem;
          background: rgba(255, 255, 255, 0.9);
          width: 100%;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ap-search-input:focus {
          border-color: var(--pale-gold);
          box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.25);
        }
        .ap-search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 1.2rem;
        }
        .ap-btn-primary {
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
          background: var(--pale-gold);
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 10px 25px -10px rgba(184, 134, 11, 0.5);
        }
        .ap-btn-primary:hover {
          background: var(--deep-gold);
        }
        .ap-btn-danger {
          padding: 0.6rem 1.2rem; border-radius: 999px; border: 1px solid #fecaca;
          background: #fef2f2; color: #b91c1c; font-size: 0.75rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.16em; cursor: pointer;
          display: inline-flex; align-items: center; gap: 0.4rem;
        }
        .ap-btn-danger:hover { background: #fee2e2; }
        .ap-toolbar-filter {
          display: inline-flex; align-items: center; gap: 0.35rem;
          padding: 0.4rem 0.9rem; border-radius: 999px;
          background: #ffffff; border: 1px solid #e2e8f0;
          font-size: 0.7rem; box-shadow: 0 8px 20px -14px rgba(15, 23, 42, 0.35);
        }
        .ap-toolbar-filter .ap-filter-label {
          text-transform: uppercase; letter-spacing: 0.18em; font-weight: 800; color: #94a3b8;
        }
        .ap-toolbar-filter select {
          border: none; background: transparent; font-size: 0.75rem; font-weight: 700; cursor: pointer;
        }
        .ap-content {
          flex: 1;
          padding: 1rem 2.5rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .ap-filters {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .ap-filter-group {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          align-items: center;
        }
        .ap-filter-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.4rem 0.9rem;
          border-radius: 999px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          font-size: 0.7rem;
          box-shadow: 0 8px 20px -14px rgba(15, 23, 42, 0.35);
        }
        .ap-filter-label {
          text-transform: uppercase;
          letter-spacing: 0.18em;
          font-weight: 800;
          color: #94a3b8;
        }
        .ap-filter-select {
          border: none;
          background: transparent;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
        }
        .ap-summary {
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #94a3b8;
        }
        .ap-card {
          background: rgba(255, 255, 255, 0.9);
          border-radius: 1.75rem;
          box-shadow: 0 14px 30px -16px rgba(15, 23, 42, 0.36);
          border: 1px solid rgba(212, 175, 55, 0.14);
          overflow: hidden;
        }
        .ap-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8rem;
        }
        .ap-table thead {
          background: rgba(248, 250, 252, 0.9);
          border-bottom: 1px solid #e2e8f0;
        }
        .ap-table th {
          padding: 1.2rem 1.25rem;
          text-align: left;
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #94a3b8;
          white-space: nowrap;
        }
        .ap-table th:last-child {
          text-align: right;
        }
        .ap-table td {
          padding: 0.9rem 1.25rem;
          border-top: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .ap-table tbody tr:hover {
          background: rgba(255, 255, 255, 0.8);
        }
        .ap-prod {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }
        .ap-prod-img {
          width: 3rem;
          height: 3rem;
          border-radius: 1rem;
          overflow: hidden;
          background: var(--soft-gold);
          border: 1px solid #e2e8f0;
          flex-shrink: 0;
        }
        .ap-prod-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .ap-prod-name {
          font-family: 'Playfair Display', serif;
          font-size: 0.9rem;
          color: #0f172a;
        }
        .ap-prod-id {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.22em;
          color: #cbd5f5;
          margin-top: 0.1rem;
        }
        .ap-brand {
          font-size: 0.78rem;
          color: #64748b;
        }
        .ap-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .ap-badge-pink {
          background: var(--pastel-pink);
          color: var(--deep-gold);
          border: 1px solid rgba(212, 175, 55, 0.25);
        }
        .ap-badge-mint {
          background: var(--pastel-mint);
          color: #047857;
          border: 1px solid #bbf7d0;
        }
        .ap-badge-dark {
          background: #020617;
          color: #ffffff;
        }
        .ap-price {
          font-size: 0.9rem;
          font-weight: 700;
        }
        .ap-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.35rem;
          opacity: 0;
          transition: opacity 0.15s;
        }
        .ap-table tbody tr:hover .ap-actions {
          opacity: 1;
        }
        .ap-icon-btn {
          border: none;
          background: none;
          padding: 0.25rem;
          cursor: pointer;
          color: #9ca3af;
        }
        .ap-icon-btn:hover {
          color: var(--pale-gold);
        }
        .ap-icon-btn.delete:hover {
          color: #ef4444;
        }
        .ap-icon-btn-edit {
          width: 2rem; height: 2rem; border-radius: 999px; border: 1px solid #e2e8f0;
          background: #ffffff; display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #9ca3af; box-shadow: 0 2px 6px -2px rgba(15,23,42,0.25);
        }
        .ap-icon-btn-edit:hover { color: var(--pale-gold); }
        .ap-card-footer {
          padding: 1.1rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.9);
        }
        .ap-pagination {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .ap-page-btn {
          width: 2rem;
          height: 2rem;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ap-page-btn.active {
          background: var(--pale-gold);
          color: #fff;
          border-color: var(--pale-gold);
        }
        .ap-page-btn:hover:not(.active):not(:disabled) {
          background: #ffffff;
          border-color: var(--pale-gold);
          color: var(--pale-gold);
        }
        .ap-page-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .ap-footer-text {
          font-size: 0.7rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.18em;
        }
        .ap-page-link {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          border: none;
          background: none;
          cursor: pointer;
          color: #94a3b8;
        }
        .ap-page-link:hover {
          color: var(--pale-gold);
        }
        .ap-create {
          margin-top: 2rem;
          padding: 1.75rem;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 1.5rem;
          border: 1px solid rgba(212, 175, 55, 0.18);
          box-shadow: 0 12px 30px -20px rgba(15, 23, 42, 0.6);
        }
        .ap-create-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.2rem;
          margin-bottom: 1rem;
        }
        .ap-create-grid {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          gap: 1rem;
        }
        @media (min-width: 768px) {
          .ap-create-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .ap-field {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          font-size: 0.8rem;
        }
        .ap-label {
          font-weight: 600;
          color: #475569;
        }
        .ap-input,
        .ap-select,
        .ap-textarea {
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          padding: 0.55rem 0.8rem;
          font-size: 0.8rem;
          outline: none;
          background: #ffffff;
        }
        .ap-input:focus,
        .ap-select:focus,
        .ap-textarea:focus {
          border-color: var(--pale-gold);
          box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.25);
        }
        .ap-textarea {
          min-height: 80px;
          resize: vertical;
        }
        .ap-create-actions {
          margin-top: 1.5rem;
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
        }
        .ap-btn-secondary {
          padding: 0.55rem 1.2rem;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          cursor: pointer;
        }
        .ap-btn-secondary:hover {
          background: #f8fafc;
        }
        .ap-message {
          margin-bottom: 1rem;
          font-size: 0.8rem;
        }
        .ap-message.ok {
          color: #16a34a;
        }
        .ap-message.err {
          color: #b91c1c;
        }
        .ap-edit-overlay {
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
        .ap-edit-modal-wrap {
          margin: auto;
          max-width: 100%;
        }
      `}</style>

      <div className="ap-wrap">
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
              <Link to="/admin/perfume/add" className="ad-nav-a active">
                <span className="material-symbols-outlined">inventory_2</span>
                Quản lý Nước hoa
              </Link>
              <Link to="/admin/brands" className="ad-nav-a">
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

        <main className="ap-main">
          <header className="ap-header">
            <div className="ap-header-left">
              <h1 className="ap-header-title">Quản lý Nước hoa</h1>
              <p className="ap-header-st">Theo dõi và cập nhật danh sách nước hoa trong hệ thống</p>
            </div>
            <div className="ap-header-right" ref={userMenuRef}>
              <div className="ap-user" onClick={() => setUserMenuOpen((prev) => !prev)}>
                <div className="ap-user-t">
                  <p className="ap-user-name">{user?.name || 'Administrator'}</p>
                </div>
                <div className="ap-avatar">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1X6G4Wyx3buWlsNDwSUL4v98snJaXI7STO3zw-O5zhw9EmL_91KZKUWjOlvry-esbdnm8_XvCtB2XHw-SJQW1gePKuOiULEEjngiEHVk5GdwiIx4kzcMjzacBVcwdbCflaDDni5zRTgiArmgTBp2KHqbYMDMUtRnvpovUhG5icKFs_ZpwYfqHf_cGzTE7_SvD0MyNhPd5_sT1cDobNWxEBA4_iAzheHsTMWiSDDAR42HkJWris8XKdMnLBuDFZ5YKeheVBHW65dA"
                    alt="Admin"
                  />
                </div>
                {userMenuOpen && (
                  <div className="ap-user-menu">
                    <Link to="/profile" className="ap-user-menu-item" onClick={() => setUserMenuOpen(false)}>
                      <span className="material-symbols-outlined">person</span>
                      <span>Thông tin</span>
                    </Link>
                    <button type="button" className="ap-user-menu-item danger" onClick={handleLogout}>
                      <span className="material-symbols-outlined">logout</span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="ap-content">
            <div className="ap-toolbar">
              <div className="ap-search">
                <span className="material-symbols-outlined ap-search-icon">search</span>
                <input
                  type="text"
                  className="ap-search-input"
                  placeholder="Tìm theo tên, thương hiệu, nồng độ..."
                  value={filters.search}
                  onChange={handleSearchChange}
                />
              </div>
              <div className="ap-toolbar-filter">
                <span className="ap-filter-label">Thương hiệu:</span>
                <select name="brand" value={filters.brand} onChange={handleFilterChange}>
                  <option value="all">Tất cả</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>{b.brandName}</option>
                  ))}
                </select>
              </div>
              <div className="ap-toolbar-filter">
                <span className="ap-filter-label">Nồng độ:</span>
                <select name="concentration" value={filters.concentration} onChange={handleFilterChange}>
                  <option value="all">Tất cả</option>
                  <option value="EDP">EDP</option>
                  <option value="EDT">EDT</option>
                  <option value="Extrait">Extrait</option>
                </select>
              </div>
              <button
                type="button"
                className="ap-btn-primary"
                onClick={() => {
                  setShowCreate(true);
                  setFormData({
                    perfumeName: '',
                    uri: '',
                    price: '',
                    concentration: '',
                    description: '',
                    ingredients: '',
                    volume: '',
                    targetAudience: '',
                    brand: ''
                  });
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
                Thêm nước hoa
              </button>
            </div>

            {message && (
              <p className={`ap-message ${message.includes('✅') ? 'ok' : 'err'}`}>
                {message}
              </p>
            )}

            {showCreate && (
              <section className="ap-create">
                <h2 className="ap-create-title">Thêm nước hoa mới</h2>
                <form onSubmit={handleCreate}>
                  <div className="ap-create-grid">
                    <div className="ap-field">
                      <label className="ap-label">Tên nước hoa *</label>
                      <input
                        className="ap-input"
                        name="perfumeName"
                        value={formData.perfumeName}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Hình ảnh (URL) *</label>
                      <input
                        className="ap-input"
                        name="uri"
                        value={formData.uri}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Giá bán *</label>
                      <input
                        className="ap-input"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Nồng độ *</label>
                      <select
                        className="ap-select"
                        name="concentration"
                        value={formData.concentration}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn nồng độ --</option>
                        <option value="Extrait">Extrait</option>
                        <option value="EDP">EDP</option>
                        <option value="EDT">EDT</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Thành phần *</label>
                      <input
                        className="ap-input"
                        name="ingredients"
                        value={formData.ingredients}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Dung tích (ml) *</label>
                      <input
                        className="ap-input"
                        type="number"
                        name="volume"
                        value={formData.volume}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Đối tượng *</label>
                      <select
                        className="ap-select"
                        name="targetAudience"
                        value={formData.targetAudience}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn đối tượng --</option>
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="unisex">Unisex</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Thương hiệu *</label>
                      <select
                        className="ap-select"
                        name="brand"
                        value={formData.brand}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn thương hiệu --</option>
                        {brands.map((b) => (
                          <option key={b._id} value={b._id}>
                            {b.brandName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="ap-field" style={{ gridColumn: '1 / -1' }}>
                      <label className="ap-label">Mô tả *</label>
                      <textarea
                        className="ap-textarea"
                        name="description"
                        value={formData.description}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="ap-create-actions">
                    <button
                      type="button"
                      className="ap-btn-secondary"
                      onClick={() => {
                        setShowCreate(false);
                        setFormData({
                          perfumeName: '',
                          uri: '',
                          price: '',
                          concentration: '',
                          description: '',
                          ingredients: '',
                          volume: '',
                          targetAudience: '',
                          brand: ''
                        });
                      }}
                    >
                      Hủy
                    </button>
                    <button type="submit" className="ap-btn-primary">
                      Thêm nước hoa mới
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="ap-card">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Thương hiệu</th>
                    <th>Nồng độ</th>
                    <th style={{ textAlign: 'right' }}>Giá niêm yết</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPerfumes.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div className="ap-prod">
                          <div className="ap-prod-img">
                            {p.uri ? (
                              <img src={p.uri} alt={p.perfumeName} />
                            ) : (
                              <div />
                            )}
                          </div>
                          <div>
                            <p className="ap-prod-name">{p.perfumeName}</p>
                            <p className="ap-prod-id">
                              ID: {p._id?.slice(-8) || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ap-brand">{p.brand?.brandName || '—'}</span>
                      </td>
                      <td>
                        {p.concentration ? (
                          <span
                            className={`ap-badge ${
                              p.concentration === 'EDP'
                                ? 'ap-badge-pink'
                                : p.concentration === 'EDT'
                                ? 'ap-badge-mint'
                                : 'ap-badge-dark'
                            }`}
                          >
                            {p.concentration.toUpperCase()}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="ap-price">{formatPrice(p.price)}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-icon-btn"
                            title="Chỉnh sửa"
                            onClick={() => handleEdit(p._id)}
                          >
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && paginatedPerfumes.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
                        Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="ap-card-footer" style={{ borderTop: '1px solid #e5e7eb', padding: '0.95rem 1.25rem', background: '#f9fafb', flexWrap: 'wrap', gap: '0.75rem' }}>
                <p className="ap-footer-text">
                  Hiển thị {startItem}–{endItem} trong tổng số {totalFiltered} sản phẩm
                  {totalFiltered !== total && (filters.search || filters.brand !== 'all' || filters.concentration !== 'all') && ` (lọc từ ${total})`}
                </p>
                <div className="ap-pagination">
                  <button
                    type="button"
                    className="ap-page-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_left</span>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`ap-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="ap-page-btn"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_right</span>
                  </button>
                </div>
              </div>
            </section>

            {showCreate && (
              <section className="ap-create">
                <h2 className="ap-create-title">Thêm nước hoa mới</h2>
                <form onSubmit={handleCreate}>
                  <div className="ap-create-grid">
                    <div className="ap-field">
                      <label className="ap-label">Tên nước hoa *</label>
                      <input
                        className="ap-input"
                        name="perfumeName"
                        value={formData.perfumeName}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Hình ảnh (URL) *</label>
                      <input
                        className="ap-input"
                        name="uri"
                        value={formData.uri}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Giá bán *</label>
                      <input
                        className="ap-input"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Nồng độ *</label>
                      <select
                        className="ap-select"
                        name="concentration"
                        value={formData.concentration}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn nồng độ --</option>
                        <option value="Extrait">Extrait</option>
                        <option value="EDP">EDP</option>
                        <option value="EDT">EDT</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Thành phần *</label>
                      <input
                        className="ap-input"
                        name="ingredients"
                        value={formData.ingredients}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Dung tích (ml) *</label>
                      <input
                        className="ap-input"
                        type="number"
                        name="volume"
                        value={formData.volume}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Đối tượng *</label>
                      <select
                        className="ap-select"
                        name="targetAudience"
                        value={formData.targetAudience}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn đối tượng --</option>
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="unisex">Unisex</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label className="ap-label">Thương hiệu *</label>
                      <select
                        className="ap-select"
                        name="brand"
                        value={formData.brand}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">-- Chọn thương hiệu --</option>
                        {brands.map((b) => (
                          <option key={b._id} value={b._id}>
                            {b.brandName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="ap-field" style={{ gridColumn: '1 / -1' }}>
                      <label className="ap-label">Mô tả *</label>
                      <textarea
                        className="ap-textarea"
                        name="description"
                        value={formData.description}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="ap-create-actions">
                    <button
                      type="button"
                      className="ap-btn-secondary"
                      onClick={() => {
                        setShowCreate(false);
                        setFormData({
                          perfumeName: '',
                          uri: '',
                          price: '',
                          concentration: '',
                          description: '',
                          ingredients: '',
                          volume: '',
                          targetAudience: '',
                          brand: ''
                        });
                      }}
                    >
                      Hủy
                    </button>
                    <button type="submit" className="ap-btn-primary">
                      Thêm nước hoa mới
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
        </main>
      </div>

      {editingPerfumeId && (
        <div
          className="ap-edit-overlay"
          onClick={() => {
            if (!editLoading) {
              setEditingPerfumeId(null);
              setEditFormData(null);
              setEditMessage('');
            }
          }}
        >
          <div className="ap-edit-modal-wrap" onClick={(e) => e.stopPropagation()}>
            {editFormData ? (
              <LuxuryEditPerfumeForm
                formData={editFormData}
                onFormChange={setEditFormData}
                brands={brands}
                onSubmit={handleEditSubmit}
                onCancel={() => {
                  if (!editLoading) {
                    setEditingPerfumeId(null);
                    setEditFormData(null);
                    setEditMessage('');
                  }
                }}
                onDelete={handleEditDelete}
                message={editMessage}
                loading={editLoading}
                productId={editingPerfumeId ? `#LP-${editingPerfumeId.slice(-8)}` : ''}
              />
            ) : (
              <div style={{ padding: '3rem', background: '#fff', borderRadius: 24, textAlign: 'center' }}>
                Đang tải...
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AddPerfume;
