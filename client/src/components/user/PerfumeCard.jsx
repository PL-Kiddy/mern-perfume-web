import React from 'react';
import { Link } from 'react-router-dom';

const PerfumeCard = ({ perfume }) => {
  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '15px',
      width: '250px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
    }}>
      <img
        src={perfume.uri}
        alt={perfume.perfumeName}
        style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '5px' }}
      />
      <h3 style={{ margin: '0', fontSize: '18px' }}>{perfume.perfumeName}</h3>
      <p style={{ margin: '0', color: '#555' }}>{perfume.brand?.brandName}</p>
      <p style={{ margin: '0', fontSize: '12px', color: '#888' }}>👥 {perfume.targetAudience === 'male' ? 'Nam' : perfume.targetAudience === 'female' ? 'Nữ' : 'Unisex'}</p>
      <p style={{ margin: '0', fontWeight: 'bold' }}>{perfume.price}₫</p>
      <Link to={`/perfume/${perfume._id}`} className="detail-button">
        Xem chi tiết
      </Link>
    </div>
  );
};

export default PerfumeCard;
