import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getPerfumeById } from '../../api/perfume';
import CommentForm from '../../components/user/CommentForm';
import '../../styles/auth.css';

const PerfumeDetail = () => {
  const { id } = useParams();
  const [perfume, setPerfume] = useState(null);
  const rawUser = localStorage.getItem('user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  const userId = user?.id || user?._id;
  const myComment = (userId && perfume?.comments)
    ? perfume.comments.find((c) => {
        const author = c.author;
        const authorId = typeof author === 'string' ? author : author?._id;
        return authorId === userId;
      }) || null
    : null;

  const reloadPerfume = useCallback(async () => {
    try {
      const res = await getPerfumeById(id);
      setPerfume(res.data);
    } catch (err) {
      console.error('Lỗi khi tải chi tiết nước hoa:', err);
    }
  }, [id]);

  useEffect(() => {
    reloadPerfume();
  }, [reloadPerfume]);

  if (!perfume) return <p>Đang tải...</p>;

  return (
    <div className="perfume-detail-container">
      <div className="perfume-grid">
        <div>
          <img src={perfume.uri} alt={perfume.perfumeName} className="perfume-image" />
        </div>
        <div>
          <h2 className="perfume-title">{perfume.perfumeName}</h2>
          <div className="perfume-meta">Thương hiệu: {perfume.brand?.brandName || 'Chưa xác định'}</div>
          <div className="perfume-price">{perfume.price?.toLocaleString()}₫</div>
          <div className="perfume-desc"><strong>Đối tượng:</strong> {perfume.targetAudience === 'male' ? '👨 Nam' : perfume.targetAudience === 'female' ? '👩 Nữ' : '👥 Unisex'}</div>
          <div className="perfume-desc"><strong>Mô tả:</strong> {perfume.description}</div>
          <div className="perfume-desc"><strong>Thành phần:</strong> {perfume.ingredients}</div>
          <div className="perfume-desc"><strong>Nồng độ:</strong> <span style={{ 
            backgroundColor: perfume.concentration === 'Extrait' ? '#FFD700' : 'transparent',
            padding: perfume.concentration === 'Extrait' ? '2px 8px' : '0',
            borderRadius: perfume.concentration === 'Extrait' ? '4px' : '0',
            fontWeight: perfume.concentration === 'Extrait' ? 'bold' : 'normal',
            color: perfume.concentration === 'Extrait' ? '#000' : 'inherit'
          }}>{perfume.concentration}</span> · <strong>Dung tích:</strong> {perfume.volume}ml</div>
        </div>
      </div>

      <div className="comments">
        <hr />
        <h3>Đánh giá</h3>
        {perfume.comments.length === 0 ? (
          <p>Chưa có đánh giá nào.</p>
        ) : (
          <>
            {/* Summary & breakdown */}
            <div className="rating-summary">
              <div>
                <div className="avg-rating">{(
                  perfume.comments.reduce((s, c) => s + c.rating, 0) / perfume.comments.length
                ).toFixed(1)}</div>
                <div className="total-reviews">{perfume.comments.length} đánh giá</div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="rating-breakdown">
                  {(() => {
                    const counts = [5, 4, 3, 2, 1].map(star => ({
                      star,
                      count: perfume.comments.filter(c => c.rating === star).length
                    }));
                    const max = Math.max(...counts.map(x => x.count), 1);
                    return counts.map((row) => (
                      <div className="breakdown-row" key={row.star}>
                        <div className="breakdown-label">{row.star}★</div>
                        <div className="breakdown-bar"><div className="bar-fill" style={{ width: `${(row.count/max)*100}%` }} /></div>
                        <div className="breakdown-count">{row.count}</div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>

            {perfume.comments.map((c, index) => (
              <div key={index} className="comment-card">
                <div className="comment-meta">
                  <strong>{c.author?.name || 'Người dùng'}</strong> · {Array.from({length:c.rating}).map((_,i)=>(<span key={i} style={{color:'#ffc107'}}>★</span>))} · {new Date(c.createdAt).toLocaleDateString()}
                </div>
                <div className="comment-content">{c.content}</div>
              </div>
            ))}
          </>
        )}

        <CommentForm perfumeId={id} onCommentAdded={reloadPerfume} existingComment={myComment} />
      </div>
    </div>
  );
};

export default PerfumeDetail;
