import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getAllPerfumes } from '../../api/perfume';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const SOFT_GOLD = '#FDFBF7';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [perfumes, setPerfumes] = useState([]);
  const [brands, setBrands] = useState([]);
  const [members, setMembers] = useState([]);
  const [message, setMessage] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, bRes, mRes] = await Promise.all([
          getAllPerfumes({}, token),
          axios.get('http://localhost:5000/api/brands'),
          axios.get('http://localhost:5000/api/members/collectors', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setPerfumes(pRes.data || []);
        setBrands(bRes.data || []);
        setMembers(mRes.data || []);
      } catch (err) {
        setMessage('Không thể tải dữ liệu dashboard');
      }
    };
    fetchData();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/');
  };

  const topPerfumes = perfumes.slice(0, 6);

  return (
    <>
      <style>{`
        .ad-wrap { display: flex; height: 100vh; font-family: 'Montserrat', sans-serif; color: #1e293b; overflow: hidden; }
        .ad-sidebar {
          width: 280px; height: 100%; flex-shrink: 0;
          background: linear-gradient(180deg, #ffffff 0%, ${PASTEL_PINK} 100%);
          border-right: 1px solid rgba(212,175,55,0.12);
          display: flex; flex-direction: column;
        }
        .ad-sidebar-inner {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .ad-brand { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2.5rem; }
        .ad-brand-icon { font-size: 1.9rem; color: ${PALE_GOLD}; }
        .ad-brand-t { font-family: 'Playfair Display', serif; font-size: 1.1rem; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #0f172a; }
        .ad-brand-st { font-size: 8px; text-transform: uppercase; letter-spacing: 0.3em; color: ${PALE_GOLD}; margin-top: -2px; font-weight: 700; }
        .ad-nav { display: flex; flex-direction: column; gap: 0.5rem; }
        .ad-nav-a {
          display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1rem; border-radius: 0.75rem;
          font-size: 0.875rem; font-weight: 500; color: #64748b; text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }
        .ad-nav-a:hover { background: rgba(255,255,255,0.6); color: ${PALE_GOLD}; }
        .ad-nav-a.active { background: #fff; color: ${PALE_GOLD}; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid rgba(212,175,55,0.15); }
        .ad-nav-a .material-symbols-outlined { font-size: 1.25rem; }
        .ad-nav-label { padding: 2rem 0 0.5rem 1rem; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; }
        .ad-nav-a.logout:hover { color: #ef4444; background: rgba(239,68,68,0.08); }
        .ad-sidebar-bottom {
          margin-top: auto;
          padding-top: 2rem;
        }
        .ad-main { flex: 1; height: 100%; overflow-y: auto; background: #f8fafc; }
        .ad-main::-webkit-scrollbar { width: 4px; }
        .ad-main::-webkit-scrollbar-track { background: transparent; }
        .ad-main::-webkit-scrollbar-thumb { background: ${PALE_GOLD}; border-radius: 10px; }
        .ad-header {
          position: sticky; top: 0; z-index: 10; height: 5rem;
          display: flex; align-items: center; justify-content: space-between; padding: 0 2rem;
          background: rgba(255,255,255,0.9); backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(212,175,55,0.12);
        }
        .ad-header-t { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #0f172a; }
        .ad-header-st { font-size: 0.75rem; color: #64748b; letter-spacing: 0.05em; }
        .ad-header-right { display: flex; align-items: center; gap: 1.5rem; }
        .ad-noti { position: relative; color: #94a3b8; cursor: pointer; }
        .ad-noti .material-symbols-outlined { font-size: 1.5rem; }
        .ad-noti-dot { position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; background: #f87171; border-radius: 50%; border: 2px solid #fff; }
        .ad-vr { width: 1px; height: 2rem; background: #e2e8f0; }
        .ad-user { display: flex; align-items: center; gap: 0.75rem; }
        .ad-user-t { text-align: right; }
        .ad-user-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
          line-height: 2.5rem;
        }
        .ad-user-role { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: ${PALE_GOLD}; }
        .ad-avatar { width: 2.5rem; height: 2.5rem; border-radius: 50%; overflow: hidden; border: 2px solid ${PALE_GOLD}; }
        .ad-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .ad-user-menu-trigger { position: relative; cursor: pointer; }
        .ad-user-menu {
          position: absolute;
          top: 3.1rem;
          right: 0;
          min-width: 210px;
          background: #ffffff;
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
        .ad-user-menu-item span.material-symbols-outlined {
          font-size: 1.1rem;
          color: #94a3b8;
        }
        .ad-user-menu-item:hover {
          background: #f8fafc;
        }
        .ad-user-menu-item.danger {
          color: #b91c1c;
        }
        @media (max-width: 640px) { .ad-user-t { display: none; } }
        .ad-content { padding: 2rem; display: flex; flex-direction: column; gap: 2rem; }
        .ad-msg { font-size: 0.9rem; color: #b91c1c; }
        .ad-msg.ok { color: #15803d; }
        .ad-stats { display: grid; grid-template-columns: repeat(1, 1fr); gap: 1.5rem; }
        @media (min-width: 768px) { .ad-stats { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .ad-stats { grid-template-columns: repeat(4, 1fr); } }
        .ad-card { background: #fff; padding: 1.5rem; border-radius: 1.25rem; box-shadow: 0 4px 14px rgba(0,0,0,0.04); border: 1px solid #f1f5f9; border-left: 4px solid ${PALE_GOLD}; }
        .ad-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem; }
        .ad-card-icon { padding: 0.5rem; border-radius: 0.5rem; color: ${PALE_GOLD}; }
        .ad-card-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: #64748b; margin-bottom: 0.25rem; }
        .ad-card-value { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #0f172a; }
        .ad-chip { font-size: 10px; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 999px; }
        .ad-chip-green { background: #dcfce7; color: #16a34a; }
        .ad-chip-gray { background: #f1f5f9; color: #64748b; }
        .ad-row { display: grid; grid-template-columns: 1fr; gap: 2rem; }
        @media (min-width: 1024px) { .ad-row { grid-template-columns: 2fr 1fr; } }
        .ad-panel { background: #fff; padding: 2rem; border-radius: 1.5rem; box-shadow: 0 4px 14px rgba(0,0,0,0.04); border: 1px solid #f1f5f9; }
        .ad-panel-h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 0.75rem; }
        .ad-panel-t { font-family: 'Playfair Display', serif; font-size: 1.25rem; color: #0f172a; }
        .ad-panel-st { font-size: 0.75rem; color: #94a3b8; letter-spacing: 0.05em; }
        .ad-chart { height: 16rem; display: flex; align-items: flex-end; justify-content: space-between; gap: 0.5rem; padding-top: 2rem; position: relative; }
        .ad-chart-line { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 0 1rem; pointer-events: none; opacity: 0.06; }
        .ad-chart-line div { width: 100%; border-top: 1px solid #0f172a; }
        .ad-chart-bar { flex: 1; display: flex; flex-direction: column; align-items: center; }
        .ad-chart-fill { width: 100%; border-radius: 0.5rem 0.5rem 0 0; background: linear-gradient(to top, ${PASTEL_PINK}, ${PALE_GOLD}); transition: height 0.3s; }
        .ad-chart-lbl { margin-top: 0.5rem; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #94a3b8; }
        .ad-select { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; border: none; background: rgba(253,251,247,0.6); color: ${PALE_GOLD}; border-radius: 999px; padding: 0.35rem 0.75rem; cursor: pointer; }
        .ad-orders { display: flex; flex-direction: column; gap: 1rem; max-height: 18rem; overflow-y: auto; padding-right: 0.25rem; }
        .ad-orders::-webkit-scrollbar { width: 4px; }
        .ad-orders::-webkit-scrollbar-thumb { background: ${PALE_GOLD}; border-radius: 10px; }
        .ad-order { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f8fafc; padding-bottom: 1rem; }
        .ad-order-l { display: flex; align-items: center; gap: 0.75rem; }
        .ad-order-av { width: 2.5rem; height: 2.5rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; }
        .ad-order-name { font-size: 0.9rem; font-weight: 700; color: #0f172a; }
        .ad-order-time { font-size: 10px; color: #94a3b8; }
        .ad-order-r { font-size: 0.9rem; font-weight: 700; color: ${PALE_GOLD}; }
        .ad-btn-outline { margin-top: 1rem; width: 100%; padding: 0.75rem; border: 1px solid #f1f5f9; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; background: #fff; color: #64748b; cursor: pointer; transition: background 0.2s; }
        .ad-btn-outline:hover { background: #f8fafc; }
        .ad-table-wrap { overflow-x: auto; }
        .ad-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
        .ad-table thead { border-bottom: 1px solid #f1f5f9; }
        .ad-table th { padding: 1rem 0.5rem; text-align: left; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; }
        .ad-table th:last-child { text-align: right; }
        .ad-table td { padding: 1rem 0.5rem; border-top: 1px solid #f1f5f9; }
        .ad-table td:last-child { text-align: right; }
        .ad-table tbody tr:hover { background: #fafafa; }
        .ad-prod { display: flex; align-items: center; gap: 0.75rem; }
        .ad-prod-img { width: 2.5rem; height: 2.5rem; border-radius: 0.5rem; background: #f1f5f9; overflow: hidden; flex-shrink: 0; }
        .ad-prod-img img { width: 100%; height: 100%; object-fit: cover; }
        .ad-prod-name { font-size: 0.9rem; font-weight: 600; color: #0f172a; }
        .ad-badge { padding: 0.2rem 0.5rem; border-radius: 0.25rem; font-size: 10px; font-weight: 700; }
        .ad-badge-amber { background: #fffbeb; color: #d97706; }
        .ad-badge-sky { background: #f0f9ff; color: #0284c7; }
        .ad-tags { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
        .ad-tag { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }
        .ad-tag-gold { background: ${SOFT_GOLD}; color: ${PALE_GOLD}; }
        .ad-tag-gray { background: #f1f5f9; color: #64748b; }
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
              <Link to="/admin/dashboard" className="ad-nav-a active">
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
              <h1 className="ad-header-t">Tổng quan</h1>
              <p className="ad-header-st">Chào mừng trở lại, Quản trị viên</p>
            </div>
            <div className="ad-header-right">
              <div className="ad-vr" />
              <div
                className="ad-user ad-user-menu-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
              >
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
            {message && <p className={`ad-msg ${message.includes('✅') ? 'ok' : ''}`}>{message}</p>}

            <section className="ad-stats">
              <div className="ad-card">
                <div className="ad-card-top">
                  <div className="ad-card-icon" style={{ background: PASTEL_MINT, color: '#059669' }}>
                    <span className="material-symbols-outlined">inventory_2</span>
                  </div>
                  <span className="ad-chip ad-chip-gray">Mới nhập</span>
                </div>
                <p className="ad-card-label">Số lượng nước hoa</p>
                <p className="ad-card-value">{perfumes.length} SP</p>
              </div>
              <div className="ad-card">
                <div className="ad-card-top">
                  <div className="ad-card-icon" style={{ background: SOFT_GOLD, color: '#d97706' }}>
                    <span className="material-symbols-outlined">stars</span>
                  </div>
                  <span className="ad-chip ad-chip-gray">Quốc tế</span>
                </div>
                <p className="ad-card-label">Thương hiệu đối tác</p>
                <p className="ad-card-value">{brands.length} Nhãn hàng</p>
              </div>
              <div className="ad-card">
                <div className="ad-card-top">
                  <div className="ad-card-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>
                    <span className="material-symbols-outlined">person_add</span>
                  </div>
                  <span className="ad-chip ad-chip-green">+0%</span>
                </div>
                <p className="ad-card-label">Tổng số thành viên</p>
                <p className="ad-card-value">{members.length} KH</p>
              </div>
            </section>

            <div className="ad-panel">
              <div className="ad-panel-h">
                <h3 className="ad-panel-t">Kho hàng bán chạy</h3>
              </div>
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Loại</th>
                      <th>Thương hiệu</th>
                      <th style={{ textAlign: 'right' }}>Giá niêm yết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topPerfumes.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div className="ad-prod">
                            <div className="ad-prod-img">
                              {p.uri && <img src={p.uri} alt={p.perfumeName} />}
                            </div>
                            <span className="ad-prod-name">{p.perfumeName}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`ad-badge ${p.concentration === 'EDT' ? 'ad-badge-sky' : 'ad-badge-amber'}`}>
                            {p.concentration || '—'}
                          </span>
                        </td>
                        <td>{p.brand?.brandName || '—'}</td>
                        <td>{p.price ? `${p.price.toLocaleString('vi-VN')}₫` : '—'}</td>
                      </tr>
                    ))}
                    {topPerfumes.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8' }}>
                          Chưa có sản phẩm nước hoa.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
