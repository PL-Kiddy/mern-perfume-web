import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllPerfumes } from '../../api/perfume';
import '../../styles/homeLuxury.css';

const Home = () => {
  const [allPerfumes, setAllPerfumes] = useState([]);
  const [featuredPerfumes, setFeaturedPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        // fetch initial perfumes and brands
        const res = await getAllPerfumes();
        setAllPerfumes(res.data);

        const featured = [...res.data]
          .sort((a, b) => (b.price || 0) - (a.price || 0))
          .slice(0, 4);
        setFeaturedPerfumes(featured);
      } catch (err) {
        console.error('Lỗi khi lấy dữ liệu:', err.message || err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const formatPrice = (value) => (value ? value.toLocaleString('vi-VN') + '₫' : 'Liên hệ');
  const bestSellers = featuredPerfumes;

  return (
    <div className="lux-home">
      <section className="lux-hero">
        <div
          className="lux-hero-bg"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCAqLrUhiHXdetqrHR243r4VsMCBGVkJt6H82gukdWzA8ch8MY_9-mcP3rOKWnWYjK5MSRkL4LWqMyRpF5vwNHp5tWW0bW-cFsySSwv5uHWWnNoREYXHn0IYcGB2fq-u99p4Q7zhbeRnk06S0DuvBVX8QgSWKcwc56389ugIX7XETVEGRtHXE5vu4IaAYhP5NdkW3SomedBF9OR-7E_v_PuxA9QyKaCWUaHgsMYdEOrqPNep2vMSg5Khg0tzBz1mmpgzzqXzzKIivk')"
          }}
        />
        <div className="lux-hero-overlay" />
        <div className="lux-hero-content lux-container">
          <div>
            <span className="lux-hero-strap">Exquisite Fragrances</span>
            <h1 className="lux-hero-title">
              Tinh Hoa<br /> <span style={{ fontStyle: 'italic', fontWeight: 300 }}>Cua Huong Sac</span>
            </h1>
            <p className="lux-hero-desc">
              Khám phá những tầng hương độc bản từ các nhà chế tác nước hoa lừng danh thế giới.
            </p>
            <div className="lux-hero-actions">
              <Link to="/products" className="lux-btn-primary">Mua sắm ngay</Link>
            </div>
          </div>
        </div>
        <div className="lux-scroll-indicator">
          <span>Cuộn để xem</span>
          <div style={{ width: '1px', height: '48px', background: 'linear-gradient(#0f172a, transparent)' }} />
        </div>
      </section>

      <section className="lux-section" id="best-sellers">
        <div className="lux-container">
          <div className="lux-section-header">
            <h2 className="lux-section-title">Sản phẩm bán chạy</h2>
            <div className="lux-section-subtitle">Những mùi hương được yêu thích nhất mùa này</div>
          </div>

          {loading ? (
            <p>Đang tải dữ liệu...</p>
          ) : bestSellers.length === 0 ? (
            <p>Không có nước hoa nổi bật.</p>
          ) : (
            <div className="lux-scroll-row">
              {bestSellers.map((perfume) => (
                <div className="lux-card" key={perfume._id}>
                  <Link to={`/perfume/${perfume._id}`} className="lux-card-link">
                    <div className="lux-card-media">
                      <img src={perfume.uri} alt={perfume.perfumeName} />
                      <div className="lux-badge">{perfume.concentration}</div>
                    </div>
                    <div className="lux-card-body">
                      <p className="lux-section-subtitle">{perfume.brand?.brandName || 'Thương hiệu cao cấp'}</p>
                      <h3 style={{ fontFamily: 'Playfair Display, serif', margin: '6px 0 14px' }}>
                        {perfume.perfumeName}
                      </h3>
                      <div className="lux-card-price">{formatPrice(perfume.price)}</div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
