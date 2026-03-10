const express = require('express');
const router = express.Router({ mergeParams: true });
const Perfume = require('../models/Perfume');
const verifyToken = require('../middleware/verifyToken');

router.post('/', verifyToken, async (req, res) => {
  const { rating, content } = req.body;
  const perfumeId = req.params.id;

  try {
    const perfume = await Perfume.findById(perfumeId);
    if (!perfume) return res.status(404).json({ error: 'Không tìm thấy nước hoa' });

    const newComment = {
      rating,
      content,
      author: req.user.id
    };

    perfume.comments.push(newComment);
    await perfume.save();

    res.status(201).json({ message: 'Đã gửi đánh giá thành công', comment: newComment });
  } catch (err) {
    res.status(500).json({ error: 'Gửi đánh giá thất bại', details: err.message });
  }
});

module.exports = router;
