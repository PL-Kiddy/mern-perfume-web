import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/perfumes';

// Lấy tất cả nước hoa (admin-only now) - pass token
// Accept optional `params` object for filtering: { name, brand, country, concentration, target }
export const getAllPerfumes = (params = {}, token) => axios.get(BASE_URL, {
  params,
  headers: token ? { Authorization: `Bearer ${token}` } : {}
});

// Lấy chi tiết nước hoa theo ID (public)
export const getPerfumeById = (id) => axios.get(`${BASE_URL}/${id}`);

// Thêm nước hoa mới (yêu cầu token)
export const createPerfume = (data, token) =>
  axios.post(BASE_URL, data, {
    headers: { Authorization: `Bearer ${token}` }
  });

// Cập nhật nước hoa theo ID (yêu cầu token)
export const updatePerfume = (id, data, token) =>
  axios.put(`${BASE_URL}/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });

// Xoá nước hoa theo ID (yêu cầu token)
export const deletePerfume = (id, token) =>
  axios.delete(`${BASE_URL}/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

// Gửi đánh giá cho nước hoa (yêu cầu token)
export const addComment = (id, comment, token) =>
  axios.post(`${BASE_URL}/${id}/comments`, comment, {
    headers: { Authorization: `Bearer ${token}` }
  });
