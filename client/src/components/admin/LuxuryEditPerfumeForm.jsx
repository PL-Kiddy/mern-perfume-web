import React from 'react';

const PALE_GOLD = '#D4AF37';
const PASTEL_PINK = '#FFF0F3';
const PASTEL_MINT = '#F0FFF4';
const DEEP_GOLD = '#B8860B';

/** Form chỉnh sửa nước hoa - giao diện Luxury, dùng trong modal hoặc full overlay. */
const LuxuryEditPerfumeForm = ({
  formData,
  onFormChange,
  brands = [],
  onSubmit,
  onCancel,
  onDelete,
  message = '',
  loading = false,
  productId = ''
}) => {
  const concentrationOptions = [
    { value: 'EDP', label: 'EDP' },
    { value: 'EDT', label: 'EDT' },
    { value: 'Extrait', label: 'EXTRAIT' },
    { value: 'EDC', label: 'EDC' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    onFormChange({ ...formData, [name]: value });
  };

  return (
    <>
      <style>{`
        .lux-form-root {
          --pale-gold: ${PALE_GOLD};
          --pastel-mint: ${PASTEL_MINT};
          --deep-gold: ${DEEP_GOLD};
          max-width: 64rem;
          width: 100%;
          background: #fff;
          border-radius: 40px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 50px -12px rgba(0,0,0,0.08);
        }
        @media (min-width: 1024px) {
          .lux-form-root { flex-direction: row; }
        }
        .lux-form-left {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          background: #FDFBF7;
          border-right: 1px solid #f1f5f9;
        }
        @media (min-width: 1024px) {
          .lux-form-left { width: 33.333%; padding: 2.5rem; }
        }
        .lux-form-left h2 { font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0; }
        .lux-form-left .lux-sub { font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; }
        .lux-form-img-wrap {
          width: 100%;
          max-width: 280px;
          aspect-ratio: 4/5;
          border-radius: 1rem;
          overflow: hidden;
          border: 1px solid var(--pale-gold);
          box-shadow: 0 0 15px rgba(212,175,55,0.1);
          background: #fff;
        }
        .lux-form-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .lux-form-id-box {
          padding: 1rem;
          background: rgba(255,255,255,0.8);
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 1rem;
          width: 100%;
        }
        .lux-form-id-box .material-symbols-outlined { color: var(--pale-gold); }
        .lux-form-id-box p:first-of-type { font-size: 10px; text-transform: uppercase; font-weight: 700; color: #94a3b8; margin: 0; }
        .lux-form-id-box p:last-of-type { font-size: 12px; font-family: monospace; font-weight: 700; color: #334155; margin: 0.1rem 0 0 0; }
        .lux-form-note { font-size: 11px; color: #94a3b8; font-style: italic; text-align: center; padding: 0 0.5rem; margin: 0; }
        .lux-form-right {
          padding: 2rem;
          overflow-y: auto;
          max-height: 85vh;
        }
        @media (min-width: 1024px) {
          .lux-form-right { width: 66.666%; padding: 3rem; }
        }
        .lux-form-right form { display: flex; flex-direction: column; gap: 1.5rem; }
        .lux-field label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #64748b;
          margin-left: 0.25rem;
          margin-bottom: 0.5rem;
        }
        .lux-form-right input,
        .lux-form-right select,
        .lux-form-right textarea {
          width: 100%;
          padding: 0.75rem 1.25rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .lux-form-right input:focus,
        .lux-form-right select:focus,
        .lux-form-right textarea:focus {
          outline: none;
          border-color: var(--pale-gold);
          box-shadow: 0 0 0 2px rgba(212,175,55,0.15);
        }
        .lux-form-right textarea { resize: none; min-height: 80px; }
        .lux-form-grid-2 { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        @media (min-width: 768px) {
          .lux-form-grid-2 { grid-template-columns: 1fr 1fr; }
        }
        .lux-form-grid-3 { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        @media (min-width: 768px) {
          .lux-form-grid-3 { grid-template-columns: repeat(3, 1fr); }
        }
        .lux-conc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        @media (min-width: 768px) {
          .lux-conc-grid { grid-template-columns: repeat(4, 1fr); }
        }
        .lux-radio-card { display: none; }
        .lux-radio-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .lux-radio-label:hover { background: #f8fafc; }
        .lux-radio-card:checked + .lux-radio-label {
          background: var(--pastel-mint);
          border-color: var(--pale-gold);
          color: var(--deep-gold);
        }
        .lux-radio-label span:first-of-type { font-size: 0.875rem; font-weight: 700; }
        .lux-form-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 1rem;
          padding-top: 1rem;
        }
        .lux-btn-update {
          padding: 1rem 2.5rem;
          background: #0f172a;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          border: none;
          border-radius: 1rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .lux-btn-update:hover:not(:disabled) { background: #1e293b; }
        .lux-btn-update:disabled { opacity: 0.6; cursor: not-allowed; }
        .lux-btn-cancel {
          padding: 1rem 2.5rem;
          background: #fff;
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .lux-btn-cancel:hover { background: #f8fafc; }
        .lux-btn-delete {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 10px;
          font-weight: 700;
          color: #f87171;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem 0;
        }
        .lux-btn-delete:hover { color: #dc2626; }
        .lux-form-spacer { flex: 1; }
        @media (max-width: 640px) { .lux-form-spacer { display: none; } }
        .lux-form-msg { font-size: 0.875rem; margin: 0; }
        .lux-form-msg.ok { color: #16a34a; }
        .lux-form-msg.err { color: #dc2626; }
      `}</style>

      <div className="lux-form-root">
        <div className="lux-form-left">
          <div style={{ textAlign: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 40, color: PALE_GOLD }}>edit_note</span>
            <h2>Chỉnh sửa sản phẩm</h2>
            <p className="lux-sub">Quản lý kho hàng cao cấp</p>
          </div>
          <div className="lux-form-img-wrap">
            <img
              alt="Perfume"
              src={formData.uri || 'https://via.placeholder.com/400x500?text=Hình+ảnh'}
            />
          </div>
          <div className="lux-form-id-box">
            <span className="material-symbols-outlined">info</span>
            <div>
              <p>ID Sản phẩm</p>
              <p>{productId || '—'}</p>
            </div>
          </div>
          <p className="lux-form-note">Hình ảnh nên có độ phân giải tối thiểu 1000×1250px.</p>
        </div>

        <div className="lux-form-right">
          <form
            onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
          >
            <div className="lux-form-grid-2">
              <div className="lux-field">
                <label>Tên nước hoa</label>
                <input
                  name="perfumeName"
                  placeholder="Nhập tên sản phẩm..."
                  value={formData.perfumeName || ''}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="lux-field">
                <label>Thương hiệu</label>
                <select
                  name="brand"
                  value={formData.brand || ''}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Chọn thương hiệu --</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>{b.brandName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lux-field">
              <label>Hình ảnh (URL)</label>
              <input
                name="uri"
                placeholder="https://..."
                value={formData.uri || ''}
                onChange={handleChange}
                required
              />
            </div>

            <div className="lux-form-grid-3">
              <div className="lux-field">
                <label>Giá (VNĐ)</label>
                <input
                  name="price"
                  type="number"
                  value={formData.price ?? ''}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="lux-field">
                <label>Đối tượng</label>
                <select
                  name="targetAudience"
                  value={formData.targetAudience || ''}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn --</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>
              <div className="lux-field">
                <label>Dung tích (ml)</label>
                <input
                  name="volume"
                  type="number"
                  value={formData.volume ?? ''}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="lux-field">
              <label>Nồng độ</label>
              <div className="lux-conc-grid">
                {concentrationOptions.map((opt) => (
                  <div key={opt.value}>
                    <input
                      type="radio"
                      name="concentration"
                      id={`conc-${opt.value}`}
                      value={opt.value}
                      className="lux-radio-card"
                      checked={(formData.concentration || '').toUpperCase() === (opt.value || '').toUpperCase()}
                      onChange={handleChange}
                    />
                    <label htmlFor={`conc-${opt.value}`} className="lux-radio-label">
                      <span>{opt.label}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="lux-field">
              <label>Mô tả sản phẩm</label>
              <textarea
                name="description"
                placeholder="Viết mô tả chi tiết về mùi hương..."
                rows={3}
                value={formData.description || ''}
                onChange={handleChange}
              />
            </div>
            <div className="lux-field">
              <label>Thành phần hương</label>
              <textarea
                name="ingredients"
                placeholder="Hương đầu, hương giữa, hương cuối..."
                rows={2}
                value={formData.ingredients || ''}
                onChange={handleChange}
              />
            </div>

            {message && (
              <p className={`lux-form-msg ${message.includes('✅') ? 'ok' : 'err'}`}>{message}</p>
            )}

            <div className="lux-form-actions">
              <button type="submit" className="lux-btn-update" disabled={loading}>
                Cập nhật sản phẩm
              </button>
              <button type="button" className="lux-btn-cancel" onClick={onCancel}>
                Hủy bỏ
              </button>
              <div className="lux-form-spacer" />
              <button type="button" className="lux-btn-delete" onClick={onDelete}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                Xóa sản phẩm
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default LuxuryEditPerfumeForm;
