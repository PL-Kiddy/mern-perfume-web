const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');
const Perfume = require('../models/Perfume');

// Lấy danh sách tất cả thương hiệu (public)
router.get('/', async (req, res) => {
  try {
    const brands = await Brand.find();
    res.json(brands);
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy danh sách thương hiệu' });
  }
});

// Lấy một thương hiệu theo ID (public)
router.get('/:id', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ error: 'Không tìm thấy thương hiệu' });
    res.json(brand);
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy thương hiệu' });
  }
});

// Thêm thương hiệu mới
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const name = (req.body.brandName || '').trim();
    if (!name) return res.status(400).json({ error: 'Tên thương hiệu là bắt buộc' });

    // Create brand without duplicate-name checks (allow duplicates)
    const newBrand = new Brand({ ...req.body, brandName: name });
    await newBrand.save();
    res.status(201).json(newBrand);
  } catch (err) {
    // Return generic error (DB-level unique index may still cause 11000 if present in DB)
    res.status(400).json({ error: 'Thêm thương hiệu thất bại', details: err.message });
  }
});

// Cập nhật thương hiệu
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const name = req.body.brandName ? req.body.brandName.trim() : null;
    const updated = await Brand.findByIdAndUpdate(
      req.params.id,
      { ...req.body, ...(name ? { brandName: name } : {}) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Không tìm thấy thương hiệu' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Cập nhật thương hiệu thất bại', details: err.message });
  }
});

// Xoá thương hiệu
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    // Kiểm tra có perfume tham chiếu tới brand này không
    const inUse = await Perfume.findOne({ brand: req.params.id });
    if (inUse) {
      return res.status(400).json({ error: 'Không thể xoá: thương hiệu đang được sử dụng bởi ít nhất một nước hoa' });
    }

    const deleted = await Brand.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Không tìm thấy thương hiệu để xoá' });
    res.json({ message: 'Đã xoá thương hiệu thành công' });
  } catch (err) {
    res.status(500).json({ error: 'Xoá thương hiệu thất bại', details: err.message });
  }
});

module.exports = router;
