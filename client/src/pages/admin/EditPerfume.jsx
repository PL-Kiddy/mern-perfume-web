import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPerfumeById, updatePerfume, deletePerfume } from '../../api/perfume';
import axios from 'axios';
import LuxuryEditPerfumeForm from '../../components/admin/LuxuryEditPerfumeForm';

const EditPerfume = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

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

  const [brands, setBrands] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [perfumeRes, brandRes] = await Promise.all([
          getPerfumeById(id),
          axios.get('http://localhost:5000/api/brands', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        const perfume = perfumeRes.data;
        setFormData({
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
        setBrands(brandRes.data || []);
      } catch (err) {
        setMessage('Không thể tải dữ liệu');
        console.error(err);
      } finally {
        setDataLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const handleSubmit = async () => {
    setLoading(true);
    setMessage('');
    try {
      await updatePerfume(id, formData, token);
      setMessage('✅ Cập nhật thành công!');
      setTimeout(() => navigate('/admin/perfume/add'), 1200);
    } catch (err) {
      setMessage('❌ Cập nhật thất bại');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/perfume/add');
  };

  const handleDelete = async () => {
    if (!window.confirm('Bạn có chắc muốn xoá nước hoa này?')) return;
    try {
      await deletePerfume(id, token);
      setMessage('✅ Đã xoá nước hoa');
      setTimeout(() => navigate('/admin/perfume/add'), 1000);
    } catch (err) {
      setMessage('❌ Xoá thất bại');
      console.error(err);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'linear-gradient(135deg, #FFF0F3 0%, #ffffff 50%, #F0FFF4 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        overflowY: 'auto',
        zIndex: 50
      }}
    >
      {dataLoading ? (
        <div style={{ padding: '3rem', background: '#fff', borderRadius: 24, textAlign: 'center' }}>
          Đang tải...
        </div>
      ) : (
        <LuxuryEditPerfumeForm
          formData={formData}
          onFormChange={setFormData}
          brands={brands}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onDelete={handleDelete}
          message={message}
          loading={loading}
          productId={id ? `#LP-${id.slice(-8)}` : ''}
        />
      )}
    </div>
  );
};

export default EditPerfume;
