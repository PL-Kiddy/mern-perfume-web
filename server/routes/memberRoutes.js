const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');
const verifyUser = require('../middleware/verifyUser');
const bcrypt = require('bcrypt');

// Lấy thông tin người dùng hiện tại
router.get('/me', verifyToken, async (req, res) => {
  try {
    const member = await Member.findById(req.user.id).select('-password');
    if (!member) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin người dùng' });
    }
    res.json(member);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Cập nhật thông tin cá nhân (hỗ trợ cập nhật từng trường)
router.put('/me', verifyToken, async (req, res) => {
  try {
    const { name, YOB, gender } = req.body;

    const updateFields = {};

    // Validate & prepare name
    if (typeof name !== 'undefined') {
      if (!name || name.length < 2 || name.length > 50) {
        return res.status(400).json({ error: 'Tên phải từ 2 đến 50 ký tự' });
      }
      updateFields.name = name;
    }

    // Validate & prepare YOB
    if (typeof YOB !== 'undefined') {
      const yobNum = Number(YOB);
      if (Number.isNaN(yobNum)) {
        return res.status(400).json({ error: 'Năm sinh không hợp lệ' });
      }
      const currentYear = new Date().getFullYear();
      const age = currentYear - yobNum;
      if (age < 16 || age > 100) {
        return res.status(400).json({ error: 'Năm sinh không hợp lệ' });
      }
      updateFields.YOB = yobNum;
    }

    // Validate & prepare gender (chấp nhận boolean hoặc các chuỗi phổ biến)
    if (typeof gender !== 'undefined') {
      let g = gender;
      if (typeof g === 'string') {
        const lower = g.toLowerCase();
        if (lower === 'nam' || lower === 'male' || lower === 'true') g = true;
        else if (lower === 'nữ' || lower === 'nu' || lower === 'female' || lower === 'false') g = false;
        else {
          // Không nhận dạng -- trả về lỗi
          return res.status(400).json({ error: 'Giới tính không hợp lệ' });
        }
      }
      if (typeof g !== 'boolean') {
        return res.status(400).json({ error: 'Giới tính không hợp lệ' });
      }
      updateFields.gender = g;
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ error: 'Không có trường nào để cập nhật' });
    }

    const updatedMember = await Member.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true }
    ).select('-password');

    if (!updatedMember) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin người dùng' });
    }

    res.json(updatedMember);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(400).json({ error: 'Cập nhật thông tin thất bại' });
  }
});

// Đổi mật khẩu
router.put('/me/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });
    }

    // Validate new password
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    // Check if current password is same as new password
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'Mật khẩu mới phải khác mật khẩu hiện tại' });
    }

    const member = await Member.findById(req.user.id);
    if (!member) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin người dùng' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, member.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
    }

  // Hash and save new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  member.password = hashedPassword;
  await member.save();

  // Inform client that password changed and client should force re-login
  res.json({ message: 'Đổi mật khẩu thành công', forceLogout: true });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(400).json({ error: 'Đổi mật khẩu thất bại' });
  }
});

// [ADMIN] Lấy danh sách tất cả thành viên
router.get('/collectors', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const members = await Member.find().select('-password');
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy danh sách thành viên' });
  }
});

module.exports = router;