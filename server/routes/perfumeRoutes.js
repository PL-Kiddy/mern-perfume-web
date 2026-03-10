const express = require('express');
const router = express.Router();
const Perfume = require('../models/Perfume');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

// Danh sách nước hoa (public)
// List perfumes with optional filters: name, brand, country, concentration, target
router.get('/', async (req, res) => {
  try {
    const { name, brand, country, concentration, target } = req.query;

    const filter = {};

    if (name) filter.perfumeName = { $regex: name, $options: 'i' };
    if (brand) filter.brand = brand;
    if (concentration) filter.concentration = concentration;
    if (target) filter.targetAudience = target;

    // If filtering by country, we need to lookup brands that match that country and filter by their ids
    if (country) {
      const Brand = require('../models/Brand');
      const brands = await Brand.find({ country: { $regex: `^${country}$`, $options: 'i' } }).select('_id');
      const brandIds = brands.map(b => b._id);
      filter.brand = { $in: brandIds };
    }

    const perfumes = await Perfume.find(filter).populate('brand');
    res.json(perfumes);
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy danh sách nước hoa', details: err.message });
  }
});

// NOTE: move search/filter routes before '/:id' to avoid route conflicts
router.get('/search', async (req, res) => {
  try {
    const { name } = req.query;
    const perfumes = await Perfume.find({
      perfumeName: { $regex: name, $options: 'i' }
    }).populate('brand');
    res.json(perfumes);
  } catch (err) {
    res.status(500).json({ error: 'Tìm kiếm thất bại' });
  }
});

// Lọc nước hoa theo thương hiệu
router.get('/brand/:brandId', async (req, res) => {
  try {
    const perfumes = await Perfume.find({
      brand: req.params.brandId
    }).populate('brand');
    res.json(perfumes);
  } catch (err) {
    res.status(500).json({ error: 'Lọc thất bại' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    // Populate brand and the author name for each comment
    const perfume = await Perfume.findById(req.params.id)
      .populate('brand')
      .populate({ path: 'comments.author', model: 'Member', select: 'name' });
    if (!perfume) {
      return res.status(404).json({ error: 'Không tìm thấy nước hoa' });
    }
    res.json(perfume);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi khi lấy chi tiết nước hoa' });
  }
});


// Thêm bình luận cho nước hoa
router.post('/:id/comments', verifyToken, async (req, res) => {
  try {
    // Chỉ cho phép thành viên bình luận, không cho admin
    if (req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin không thể gửi bình luận' });
    }

    const perfume = await Perfume.findById(req.params.id);
    if (!perfume) {
      return res.status(404).json({ error: 'Không tìm thấy nước hoa' });
    }

    // Kiểm tra xem người dùng đã bình luận chưa
    const existingComment = perfume.comments.find(
      c => c.author.toString() === req.user.id
    );
    if (existingComment) {
      return res.status(400).json({ error: 'Bạn đã bình luận cho nước hoa này rồi' });
    }

    const { rating, content } = req.body;
    perfume.comments.push({
      rating,
      content,
      author: req.user.id
    });

    await perfume.save();
    res.status(201).json(perfume);
  } catch (err) {
    res.status(500).json({ error: 'Thêm bình luận thất bại' });
  }
});

// Sửa đánh giá (chỉ tác giả, chỉ 1 lần)
router.put('/:id/comments/:commentId', verifyToken, async (req, res) => {
  try {
    if (req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin không thể sửa đánh giá' });
    }
    const perfume = await Perfume.findById(req.params.id);
    if (!perfume) return res.status(404).json({ error: 'Không tìm thấy nước hoa' });
    const comment = perfume.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Không tìm thấy đánh giá' });
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Chỉ được sửa đánh giá của chính bạn' });
    }
    if (comment.edited) {
      return res.status(400).json({ error: 'Mỗi đánh giá chỉ được sửa 1 lần' });
    }
    const { rating, content } = req.body;
    if (rating != null) comment.rating = rating;
    if (content != null) comment.content = content;
    comment.edited = true;
    await perfume.save();
    res.json(perfume);
  } catch (err) {
    res.status(500).json({ error: 'Sửa đánh giá thất bại' });
  }
});

// [ADMIN] Thêm nước hoa mới
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const newPerfume = new Perfume(req.body);
    await newPerfume.save();
    res.status(201).json(newPerfume);
  } catch (err) {
    res.status(400).json({ error: 'Thêm nước hoa thất bại', details: err.message });
  }
});

router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const updatedPerfume = await Perfume.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedPerfume) {
      return res.status(404).json({ error: 'Không tìm thấy nước hoa để cập nhật' });
    }
    res.json(updatedPerfume);
  } catch (err) {
    res.status(400).json({ error: 'Cập nhật nước hoa thất bại', details: err.message });
  }
});

router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const deletedPerfume = await Perfume.findByIdAndDelete(req.params.id);
    if (!deletedPerfume) {
      return res.status(404).json({ error: 'Không tìm thấy nước hoa để xoá' });
    }
    res.json({ message: 'Đã xoá nước hoa thành công' });
  } catch (err) {
    res.status(500).json({ error: 'Xoá nước hoa thất bại', details: err.message });
  }
});

module.exports = router;
