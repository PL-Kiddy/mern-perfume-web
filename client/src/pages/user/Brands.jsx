import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getAllPerfumes } from '../../api/perfume';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';

const ICONS = ['diamond', 'storm', 'cruelty_free', 'auto_awesome', 'spa', 'eco', 'volunteer_activism', 'star'];

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [perfumes, setPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countryFilter, setCountryFilter] = useState('');

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [bRes, pRes] = await Promise.all([
          axios.get('http://localhost:5000/api/brands'),
          getAllPerfumes()
        ]);
        setBrands(bRes.data || []);
        setPerfumes(pRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const countries = useMemo(() => {
    const set = new Set();
    (brands || []).forEach((b) => b.country && set.add(b.country.trim()));
    return ['Tất cả', ...Array.from(set).filter(Boolean).sort()];
  }, [brands]);

  const filteredBrands = useMemo(() => {
    if (!countryFilter || countryFilter === 'Tất cả') return brands;
    return brands.filter((b) => (b.country || '').trim() === countryFilter);
  }, [brands, countryFilter]);

  const perfumesByBrand = useMemo(() => {
    const map = {};
    (perfumes || []).forEach((p) => {
      const id = p.brand?._id || p.brand;
      if (!id) return;
      if (!map[id]) map[id] = [];
      map[id].push(p);
    });
    return map;
  }, [perfumes]);

  const formatPrice = (v) => (v != null ? v.toLocaleString('vi-VN') + '₫' : '—');

  return (
    <>
      <style>{`
        .br-page {
          min-height: 100vh;
          background: linear-gradient(135deg, ${PASTEL_PINK} 0%, #ffffff 50%, ${PASTEL_MINT} 100%);
          font-family: 'Montserrat', sans-serif;
          color: #0f172a;
        }
        .br-hero {
          padding: 5rem 1.5rem;
          background: rgba(255,255,255,0.3);
          text-align: center;
        }
        .br-hero-strap {
          color: ${PALE_GOLD};
          font-weight: 700;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          font-size: 0.75rem;
          margin-bottom: 1rem;
          display: block;
        }
        .br-hero h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.5rem, 5vw, 4.5rem);
          color: #0f172a;
          margin-bottom: 1.5rem;
        }
        .br-hero h1 em { font-style: italic; font-weight: 300; }
        .br-hero-desc {
          max-width: 42rem;
          margin: 0 auto;
          color: #64748b;
          font-weight: 300;
          line-height: 1.6;
        }
        .br-section { padding-bottom: 6rem; }
        .br-container {
          max-width: 80rem;
          margin: 0 auto;
          padding: 0 1.5rem;
        }
        @media (min-width: 1024px) { .br-container { padding: 0 3rem; } }
        .br-tabs {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 4rem;
        }
        .br-tab {
          padding: 0.5rem 1.5rem;
          border-bottom: 2px solid transparent;
          background: none;
          border-top: none;
          border-left: none;
          border-right: none;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
        .br-tab:hover { border-color: #e2e8f0; color: #64748b; }
        .br-tab.active { border-color: ${PALE_GOLD}; color: ${PALE_GOLD}; }
        .br-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
        }
        @media (min-width: 768px) { .br-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (min-width: 1024px) { .br-grid { grid-template-columns: repeat(3, 1fr); } }
        .br-card {
          position: relative;
          background: #fff;
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 20px 40px -15px rgba(212, 175, 55, 0.1);
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .br-card:hover { border-color: ${PALE_GOLD}; }
        .br-card-icon {
          width: 6rem;
          height: 6rem;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: grayscale(100%);
          transition: filter 0.4s;
        }
        .br-card:hover .br-card-icon { filter: grayscale(0); }
        .br-card-icon .material-symbols-outlined { font-size: 3.5rem; color: #334155; }
        .br-card h3 {
          font-family: 'Playfair Display', serif;
          font-size: 1.5rem;
          color: #0f172a;
          margin-bottom: 0.75rem;
          letter-spacing: 0.02em;
        }
        .br-card-desc {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 300;
          line-height: 1.5;
          margin-bottom: 1.5rem;
          flex: 1;
        }
        .br-card-line {
          width: 3rem;
          height: 1px;
          background: rgba(212, 175, 55, 0.3);
          transition: width 0.3s;
        }
        .br-card:hover .br-card-line { width: 6rem; }
        .br-overlay {
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.95);
          opacity: 0;
          transform: translateY(0.5rem);
          transition: opacity 0.4s, transform 0.4s;
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          pointer-events: none;
        }
        .br-card:hover .br-overlay {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .br-overlay-title {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: ${PALE_GOLD};
          margin-bottom: 1rem;
          text-align: center;
        }
        .br-overlay-list {
          flex: 1;
          overflow-y: auto;
          padding: 0 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .br-overlay-list::-webkit-scrollbar { width: 4px; height: 4px; }
        .br-overlay-list::-webkit-scrollbar-track { background: transparent; }
        .br-overlay-list::-webkit-scrollbar-thumb { background: ${PALE_GOLD}; border-radius: 10px; }
        .br-overlay-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          text-decoration: none;
          color: inherit;
        }
        .br-overlay-item:hover { opacity: 0.9; }
        .br-overlay-item img {
          width: 4rem;
          height: 4rem;
          object-fit: cover;
          border-radius: 0.5rem;
          background: #f1f5f9;
          flex-shrink: 0;
        }
        .br-overlay-item-text { text-align: left; }
        .br-overlay-item-text h4 {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          color: #0f172a;
        }
        .br-overlay-item-text p { font-size: 10px; color: #94a3b8; }
        .br-overlay-btn {
          margin-top: 1rem;
          width: 100%;
          padding: 0.75rem;
          background: #0f172a;
          color: #fff;
          border: none;
          border-radius: 0.75rem;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          cursor: pointer;
          transition: background 0.2s;
        }
        .br-overlay-btn:hover { background: ${PALE_GOLD}; }
        .br-featured {
          grid-column: 1 / -1;
        }
        @media (min-width: 1024px) { .br-featured { grid-column: span 2; } }
        .br-featured-inner {
          position: relative;
          background: linear-gradient(to right, ${PASTEL_PINK}, ${PASTEL_MINT});
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 20px 40px -15px rgba(212, 175, 55, 0.1);
          padding: 2rem;
          display: flex;
          align-items: center;
          gap: 3rem;
          transition: border-color 0.3s;
        }
        .br-featured-inner:hover { border-color: ${PALE_GOLD}; }
        .br-featured-icon {
          width: 8rem;
          height: 8rem;
          flex-shrink: 0;
          background: rgba(255,255,255,0.5);
          backdrop-filter: blur(4px);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.4s;
        }
        .br-featured:hover .br-featured-icon { transform: scale(1.1); }
        .br-featured-icon .material-symbols-outlined { font-size: 4rem; color: ${PALE_GOLD}; }
        .br-featured-text { flex: 1; text-align: left; }
        .br-featured-text h3 {
          font-family: 'Playfair Display', serif;
          font-size: 1.875rem;
          color: #0f172a;
          margin-bottom: 0.75rem;
          letter-spacing: 0.02em;
        }
        .br-featured-text p {
          font-size: 0.875rem;
          color: #475569;
          font-weight: 300;
          line-height: 1.5;
          margin-bottom: 1rem;
          max-width: 32rem;
        }
        .br-featured-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: ${PALE_GOLD};
          text-decoration: none;
          transition: gap 0.2s;
        }
        .br-featured-link:hover { gap: 1rem; }
        .br-banner {
          position: relative;
          height: 28rem;
          margin-bottom: 6rem;
          overflow: hidden;
        }
        .br-banner-bg {
          position: absolute;
          inset: 0;
          background: #0f172a;
        }
        .br-banner-bg img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.4;
          filter: grayscale(100%);
        }
        .br-banner-inner {
          position: relative;
          z-index: 1;
          max-width: 80rem;
          margin: 0 auto;
          padding: 0 1.5rem;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          color: #fff;
        }
        .br-banner h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.75rem, 4vw, 3rem);
          font-style: italic;
          font-weight: 400;
          margin-bottom: 1.5rem;
        }
        .br-banner p {
          max-width: 36rem;
          color: #cbd5e1;
          font-weight: 300;
          line-height: 1.6;
          margin-bottom: 2.5rem;
        }
        .br-banner-btn {
          padding: 1rem 2.5rem;
          border: 1px solid rgba(255,255,255,0.3);
          border-radius: 9999px;
          background: transparent;
          color: #fff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          cursor: pointer;
          transition: background 0.2s, color 0.2s;
        }
        .br-banner-btn:hover {
          background: #fff;
          color: #0f172a;
        }
      `}</style>

      <div className="br-page">
        <section className="br-hero">
          <div className="br-container">
            <span className="br-hero-strap">The Alchemists</span>
            <h1>Thương Hiệu <em>Lừng Danh</em></h1>
            <p className="br-hero-desc">
              Khám phá những ngôi nhà chế tác hương thơm danh tiếng nhất thế giới. Từ truyền thống lâu đời đến những sáng tạo đương đại đột phá.
            </p>
          </div>
        </section>

        <section className="br-section">
          <div className="br-container">
            <div className="br-tabs">
              {countries.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`br-tab ${(!countryFilter && c === 'Tất cả') || countryFilter === c ? 'active' : ''}`}
                  onClick={() => setCountryFilter(c === 'Tất cả' ? '' : c)}
                >
                  {c}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-slate-500 text-center">Đang tải...</p>
            ) : (
              <div className="br-grid">
                {filteredBrands.map((brand, index) => {
                  const topPerfumes = (perfumesByBrand[brand._id] || []).slice(0, 3);
                  const icon = ICONS[index % ICONS.length];
                  return (
                    <div key={brand._id} className="br-card">
                      <div className="br-card-icon">
                        <span className="material-symbols-outlined">{icon}</span>
                      </div>
                      <h3>{brand.brandName}</h3>
                      <p className="br-card-desc">
                        {brand.description || `Biểu tượng của sự sang trọng${brand.country ? ` ${brand.country}` : ''}, với những nốt hương tinh khiết và quý phái.`}
                      </p>
                      <div className="br-card-line" />

                      <div className="br-overlay">
                        <p className="br-overlay-title">Top Sản phẩm</p>
                        <div className="br-overlay-list">
                          {topPerfumes.length === 0 ? (
                            <div className="text-sm text-slate-400 italic opacity-60">Chưa có sản phẩm hiển thị</div>
                          ) : (
                            topPerfumes.map((p) => (
                              <Link
                                key={p._id}
                                to={`/perfume/${p._id}`}
                                className="br-overlay-item"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <img src={p.uri} alt={p.perfumeName} />
                                <div className="br-overlay-item-text">
                                  <h4>{p.perfumeName}</h4>
                                  <p>{formatPrice(p.price)}</p>
                                </div>
                              </Link>
                            ))
                          )}
                        </div>
                        <Link to="/products" className="br-overlay-btn" style={{ textDecoration: 'none', color: 'inherit', textAlign: 'center' }}>
                          Xem bộ sưu tập
                        </Link>
                      </div>
                    </div>
                  );
                })}

                <div className="br-featured">
                  <Link to="/products" className="br-featured-inner" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="br-featured-icon">
                      <span className="material-symbols-outlined">history_edu</span>
                    </div>
                    <div className="br-featured-text">
                      <h3>Heritage Collection</h3>
                      <p>
                        Những di sản mùi hương được truyền thừa qua nhiều thế hệ, tái hiện vẻ đẹp vương giả của quá khứ trong thế giới hiện đại.
                      </p>
                      <span className="br-featured-link">
                        Tìm hiểu lịch sử <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>east</span>
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="br-banner">
          <div className="br-banner-bg">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVLcRfvBdS-B7VcF8EPIC81Wkpi0aRYVBN-jTubl3LdPiGvI1xPcOGXGmaDfWs2wzN3CXcRb9wJKXnYHTmF2wyy-7GeqA9jdqSaHg6ICD-mawrUk9XFngm2mH5keowFsBK_SmNK_ZDC7I-FEnBkjwm6BswkSMn7tqlV8xvNTlIN9SNJH7OyZRUDej0P7m6k8eu5GM3sANLjBUJIsU8Yc4hIibovOigRcg_ci2aWwu_xfdxzWoguKUl-Enblovn7RWr-xi99z_RX9E"
              alt="Artistic Perfume"
            />
          </div>
          <div className="br-banner-inner">
            <h2>Hành trình của những nốt hương</h2>
            <p>
              Mỗi thương hiệu chúng tôi tuyển chọn đều mang trong mình một câu chuyện riêng, một triết lý sáng tạo khác biệt về cái đẹp và sự tinh tế.
            </p>
            <Link to="/products">
              <button type="button" className="br-banner-btn">Gặp gỡ các nhà chế tác</button>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default Brands;
