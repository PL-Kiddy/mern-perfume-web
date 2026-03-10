import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getAllPerfumes } from '../../api/perfume';

const PALE_GOLD = '#D4AF37';
const DEEP_GOLD = '#B8860B';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const LUXURY_SOFT = '#FDFBF7';

const CONCENTRATIONS = ['EDP', 'EDT', 'Extrait'];
const TARGET_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nữ' },
  { value: 'unisex', label: 'Unisex' }
];

const PER_PAGE = 12;
const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: Thấp đến Cao' },
  { value: 'price-desc', label: 'Giá: Cao đến Thấp' },
  { value: 'name', label: 'Tên A-Z' }
];

const ProductList = () => {
  const [perfumes, setPerfumes] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandIds, setSelectedBrandIds] = useState([]);
  const [concentration, setConcentration] = useState('');
  const [target, setTarget] = useState('');
  const [priceMax, setPriceMax] = useState(50000000);
  const [priceMin, setPriceMin] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [pRes, bRes] = await Promise.all([
          getAllPerfumes(),
          axios.get('http://localhost:5000/api/brands')
        ]);
        setPerfumes(pRes.data || []);
        setBrands(bRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBrandIds, concentration, target, priceMax]);

  const toggleBrand = (id) => {
    setSelectedBrandIds((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const applyFilters = () => setCurrentPage(1);

  const filteredAndSorted = useMemo(() => {
    let list = [...perfumes];
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.perfumeName && p.perfumeName.toLowerCase().includes(q)) ||
          (p.brand?.brandName && p.brand.brandName.toLowerCase().includes(q))
      );
    }
    if (selectedBrandIds.length > 0) {
      list = list.filter((p) => p.brand && selectedBrandIds.includes(p.brand._id));
    }
    if (concentration) list = list.filter((p) => p.concentration === concentration);
    if (target) list = list.filter((p) => p.targetAudience === target);
    list = list.filter((p) => p.price != null && p.price >= priceMin && p.price <= priceMax);

    if (sortBy === 'newest') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    else if (sortBy === 'price-asc') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sortBy === 'price-desc') list.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sortBy === 'name') list.sort((a, b) => (a.perfumeName || '').localeCompare(b.perfumeName || ''));

    return list;
  }, [perfumes, searchQuery, selectedBrandIds, concentration, target, priceMin, priceMax, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PER_PAGE));
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredAndSorted.slice(start, start + PER_PAGE);
  }, [filteredAndSorted, currentPage]);

  const formatPrice = (v) => (v != null ? v.toLocaleString('vi-VN') + '₫' : '—');

  return (
    <>
      <style>{`
        .pl-page {
          min-height: 100vh;
          background: linear-gradient(135deg, ${PASTEL_PINK} 0%, #ffffff 50%, ${PASTEL_MINT} 100%);
          background-attachment: fixed;
          font-family: 'Montserrat', sans-serif;
          color: #0f172a;
        }
        .pl-main {
          max-width: 80rem;
          margin: 0 auto;
          padding: 3rem 1.5rem 4rem;
        }
        @media (min-width: 1024px) { .pl-main { padding: 3rem 3rem 5rem; } }
        .pl-hero {
          margin-bottom: 3rem;
          text-align: center;
        }
        .pl-hero h1 {
          font-family: 'Playfair Display', serif;
          font-size: 2.8rem;
          color: #0f172a;
          margin-bottom: 0.5rem;
        }
        .pl-hero-sub {
          color: #64748b;
          font-weight: 300;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          font-size: 0.75rem;
        }
        .pl-search-wrap {
          max-width: 42rem;
          margin: 2rem auto 0;
          position: relative;
        }
        .pl-search-wrap .material-symbols-outlined {
          position: absolute;
          left: 1.5rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 1.25rem;
          pointer-events: none;
        }
        .pl-search-wrap:focus-within .material-symbols-outlined { color: ${PALE_GOLD}; }
        .pl-search {
          width: 100%;
          height: 4rem;
          padding-left: 3.5rem;
          padding-right: 2rem;
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(8px);
          border: none;
          border-radius: 9999px;
          font-size: 0.875rem;
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
          outline: none;
          transition: box-shadow 0.2s;
        }
        .pl-search:focus { box-shadow: 0 0 0 2px ${PALE_GOLD}; }
        .pl-layout {
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }
        @media (min-width: 1024px) {
          .pl-layout { flex-direction: row; gap: 3rem; }
        }
        .pl-sidebar {
          width: 100%;
          flex-shrink: 0;
        }
        @media (min-width: 1024px) { .pl-sidebar { width: 18rem; } }
        .pl-filter-block {
          margin-bottom: 2.5rem;
        }
        .pl-filter-title {
          font-weight: 700;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          color: #0f172a;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 0.5rem;
          margin-bottom: 1rem;
        }
        .pl-filter-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          margin-bottom: 0.75rem;
        }
        .pl-filter-item:hover { color: #0f172a; }
        .pl-filter-item input[type="checkbox"],
        .pl-filter-item input[type="radio"] {
          width: 1rem;
          height: 1rem;
          accent-color: ${PALE_GOLD};
        }
        .pl-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .pl-pill {
          padding: 0.5rem 1rem;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-radius: 9999px;
          border: 1px solid #e2e8f0;
          background: #fff;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
        .pl-pill:hover, .pl-pill.active {
          border-color: ${PALE_GOLD};
          color: ${PALE_GOLD};
        }
        .pl-pill.active { background: #fff; }
        .pl-range-wrap { margin-top: 1rem; }
        .pl-range {
          width: 100%;
          height: 4px;
          background: #e2e8f0;
          border-radius: 4px;
          appearance: none;
          accent-color: ${PALE_GOLD};
        }
        .pl-range-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 0.75rem;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #64748b;
        }
        .pl-btn-apply {
          width: 100%;
          padding: 1rem;
          background: #0f172a;
          color: #fff;
          border: none;
          border-radius: 0.75rem;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          cursor: pointer;
          box-shadow: 0 10px 24px -8px rgba(15,23,42,0.3);
          transition: background 0.2s;
        }
        .pl-btn-apply:hover { background: #1e293b; }
        .pl-content { flex: 1; min-width: 0; }
        .pl-toolbar {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2.5rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .pl-toolbar-count {
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 300;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .pl-sort {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .pl-sort label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #94a3b8;
        }
        .pl-sort select {
          border: none;
          background: transparent;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #0f172a;
          cursor: pointer;
          outline: none;
        }
        .pl-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }
        @media (min-width: 768px) { .pl-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1280px) { .pl-grid { grid-template-columns: repeat(3, 1fr); } }
        .pl-card {
          background: #fff;
          border-radius: 1.5rem;
          overflow: hidden;
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
          border: 1px solid #f1f5f9;
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .pl-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px -12px rgba(0,0,0,0.1);
        }
        .pl-card-link { text-decoration: none; color: inherit; display: block; }
        .pl-card-media {
          position: relative;
          aspect-ratio: 4/5;
          background: rgba(255,240,243,0.3);
          overflow: hidden;
        }
        .pl-card-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s;
        }
        .pl-card:hover .pl-card-media img { transform: scale(1.08); }
        .pl-card-badge {
          position: absolute;
          top: 1rem;
          left: 1rem;
          background: rgba(255,255,255,0.9);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0f172a;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }
        .pl-card-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.05);
          opacity: 0;
          transition: opacity 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }
        .pl-card:hover .pl-card-overlay { opacity: 1; }
        .pl-card-overlay button {
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          border: none;
          background: #fff;
          color: #0f172a;
          box-shadow: 0 10px 24px -8px rgba(0,0,0,0.15);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s;
        }
        .pl-card-overlay button:hover { transform: scale(1.1); }
        .pl-card-body {
          padding: 2rem;
          text-align: center;
        }
        .pl-card-brand {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2em;
          color: ${PALE_GOLD};
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
        .pl-card-name {
          font-family: 'Playfair Display', serif;
          font-size: 1.125rem;
          color: #0f172a;
          margin-bottom: 1rem;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .pl-card-price {
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
          padding-top: 1rem;
          border-top: 1px solid #f1f5f9;
        }
        .pl-pagination {
          margin-top: 4rem;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .pl-pagination button {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 50%;
          border: 1px solid #e2e8f0;
          background: #fff;
          color: #64748b;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: border-color 0.2s, color 0.2s, background 0.2s;
        }
        .pl-pagination button:hover:not(:disabled) {
          border-color: ${PALE_GOLD};
          color: ${PALE_GOLD};
        }
        .pl-pagination button.active {
          background: #0f172a;
          color: #fff;
          border-color: #0f172a;
        }
        .pl-pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>

      <div className="pl-page">
        <main className="pl-main">
          <div className="pl-hero">
            <h1>Danh Mục Sản Phẩm</h1>
            <p className="pl-hero-sub">Khám phá thế giới hương thơm thượng lưu</p>
            <div className="pl-search-wrap">
              <span className="material-symbols-outlined">search</span>
              <input
                type="text"
                className="pl-search"
                placeholder="Tìm kiếm mùi hương của bạn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
              />
            </div>
          </div>

          <div className="pl-layout">
            <aside className="pl-sidebar">
              <div className="pl-filter-block">
                <h4 className="pl-filter-title">Thương hiệu</h4>
                <div className="custom-scrollbar" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                  {brands.map((b) => (
                    <label key={b._id} className="pl-filter-item">
                      <input
                        type="checkbox"
                        checked={selectedBrandIds.includes(b._id)}
                        onChange={() => toggleBrand(b._id)}
                      />
                      <span className="text-sm text-slate-600">{b.brandName}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="pl-filter-block">
                <h4 className="pl-filter-title">Nồng độ</h4>
                <div className="pl-pills">
                  {CONCENTRATIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`pl-pill ${concentration === c ? 'active' : ''}`}
                      onClick={() => setConcentration(concentration === c ? '' : c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pl-filter-block">
                <h4 className="pl-filter-title">Giá</h4>
                <div className="pl-range-wrap">
                  <input
                    type="range"
                    className="pl-range"
                    min={0}
                    max={50000000}
                    step={500000}
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                  />
                  <div className="pl-range-labels">
                    <span>{formatPrice(priceMin)}</span>
                    <span>{priceMax >= 50000000 ? '20.000.000₫+' : formatPrice(priceMax)}</span>
                  </div>
                </div>
              </div>
              <div className="pl-filter-block">
                <h4 className="pl-filter-title">Đối tượng</h4>
                {TARGET_OPTIONS.map((opt) => (
                  <label key={opt.value || 'all'} className="pl-filter-item">
                    <input
                      type="radio"
                      name="target"
                      checked={target === opt.value}
                      onChange={() => setTarget(opt.value)}
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
              <button type="button" className="pl-btn-apply" onClick={applyFilters}>
                Áp dụng bộ lọc
              </button>
            </aside>

            <div className="pl-content">
              <div className="pl-toolbar">
                <p className="pl-toolbar-count">
                  Hiển thị {paginatedList.length} / {filteredAndSorted.length} sản phẩm
                </p>
                <div className="pl-sort">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sắp xếp:</span>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {loading ? (
                <p className="text-slate-500">Đang tải...</p>
              ) : (
                <>
                  <div className="pl-grid">
                    {paginatedList.map((perfume) => (
                      <div className="pl-card" key={perfume._id}>
                        <Link to={`/perfume/${perfume._id}`} className="pl-card-link">
                          <div className="pl-card-media">
                            <img src={perfume.uri} alt={perfume.perfumeName} />
                            <span className="pl-card-badge">{perfume.concentration}</span>
                          </div>
                          <div className="pl-card-body">
                            <p className="pl-card-brand">{perfume.brand?.brandName || 'Thương hiệu'}</p>
                            <h3 className="pl-card-name">{perfume.perfumeName}</h3>
                            <p className="text-xs text-slate-500" style={{ marginBottom: '0.5rem' }}>
                              Đối tượng:{' '}
                              {perfume.targetAudience === 'male'
                                ? 'Nam'
                                : perfume.targetAudience === 'female'
                                ? 'Nữ'
                                : perfume.targetAudience === 'unisex'
                                ? 'Unisex'
                                : '—'}
                            </p>
                            <div className="pl-card-price">{formatPrice(perfume.price)}</div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>

                  {filteredAndSorted.length === 0 && (
                    <p className="text-slate-500 text-center py-12">Không tìm thấy sản phẩm nào.</p>
                  )}

                  {totalPages > 1 && (
                    <div className="pl-pagination">
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>west</span>
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          type="button"
                          className={currentPage === page ? 'active' : ''}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>east</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default ProductList;
