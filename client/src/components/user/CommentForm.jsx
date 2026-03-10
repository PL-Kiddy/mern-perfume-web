import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../../styles/auth.css';

const STARS = [1, 2, 3, 4, 5];

const CommentForm = ({ perfumeId, onCommentAdded, existingComment }) => {
  const [comment, setComment] = useState({
    rating: existingComment?.rating || 0,
    content: existingComment?.content ?? ''
  });
  const [message, setMessage] = useState('');
  const [hover, setHover] = useState(0);
  const [showEditForm, setShowEditForm] = useState(false);
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const canEdit = existingComment && !existingComment.edited;
  const isEditMode = canEdit && showEditForm;

  useEffect(() => {
    if (existingComment) {
      setComment({ rating: existingComment.rating || 0, content: existingComment.content ?? '' });
    } else {
      setComment({ rating: 0, content: '' });
    }
  }, [existingComment]);

  const handleChange = e => {
    setComment({ ...comment, [e.target.name]: e.target.value });
  };

  const setRating = (value) => {
    setComment({ ...comment, rating: value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await axios.put(
          `http://localhost:5000/api/perfumes/${perfumeId}/comments/${existingComment._id}`,
          comment,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage('✅ Đã cập nhật đánh giá');
        setShowEditForm(false);
      } else {
        await axios.post(
          `http://localhost:5000/api/perfumes/${perfumeId}/comments`,
          comment,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage('✅ Đã gửi đánh giá');
        setComment({ rating: 0, content: '' });
      }
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      setMessage(err.response?.data?.error || '❌ Thao tác thất bại');
      console.error(err);
    }
  };

  if (!token) return <p className="message error">Vui lòng <a href="/login">đăng nhập</a> để gửi đánh giá.</p>;

  if (role === 'admin') return <p className="message">Bạn đang đăng nhập với quyền Admin — không thể gửi đánh giá, chỉ có thể xem.</p>;

  if (existingComment && existingComment.edited) {
    return <p className="message">Bạn đã sửa đánh giá 1 lần. Không thể sửa thêm.</p>;
  }

  if (canEdit && !showEditForm) {
    return (
      <div className="comment-form">
        <p className="message">Bạn đã đánh giá sản phẩm này.</p>
        <button type="button" className="detail-button" onClick={() => setShowEditForm(true)}>Sửa đánh giá</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <h4>{isEditMode ? 'Sửa đánh giá của bạn' : 'Gửi đánh giá của bạn'}</h4>
      <div className="rating-stars" style={{ marginBottom: 6 }}>
        {STARS.map((i) => (
          <span
            key={i}
            className={`star ${(hover || comment.rating) >= i ? 'filled' : ''}`}
            onClick={() => setRating(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            role="button"
            aria-label={`${i} sao`}
          >
            ★
          </span>
        ))}
        <div style={{ marginLeft: 12, color: '#475569', fontWeight: 600 }}>
          {comment.rating ? `${comment.rating} sao (1–5)` : 'Chọn 1–5 sao'}
        </div>
      </div>
      <textarea name="content" placeholder="Nội dung đánh giá" value={comment.content} onChange={handleChange} required />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="submit" className="detail-button">{isEditMode ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}</button>
        {isEditMode && (
          <button type="button" className="detail-button" style={{ background: '#64748b' }} onClick={() => { setShowEditForm(false); setMessage(''); }}>Hủy</button>
        )}
      </div>
      {message && <p className={message.includes('✅') ? 'message success' : 'message error'}>{message}</p>}
    </form>
  );
};

export default CommentForm;
