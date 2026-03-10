const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const Member = require('../models/Member');

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt with:', { email, password });
        
        // Kiểm tra email và password có được gửi không
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        // Tìm user theo email
        const user = await Member.findOne({ email });
        console.log('Found user:', user ? 'Yes' : 'No');
        
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Kiểm tra password
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password match:', isMatch ? 'Yes' : 'No');
        
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Tạo token (chuẩn hoá payload dùng 'id')
        const token = jwt.sign(
            { 
                id: user._id,
                email: user.email,
                isAdmin: user.isAdmin
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('Login successful for:', email);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                isAdmin: user.isAdmin
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi đăng nhập'
        });
    }
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, YOB, gender } = req.body;

    // Validation
    if (!email || !password || !name || !YOB) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email không hợp lệ' });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    // Validate year of birth
    const currentYear = new Date().getFullYear();
    const age = currentYear - YOB;
    if (age < 16 || age > 100) {
      return res.status(400).json({ error: 'Năm sinh không hợp lệ' });
    }

    // Check if email exists
    const existing = await Member.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email đã tồn tại' });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new Member({
      email,
      password: hashed,
      name,
      YOB,
      gender,
      isAdmin: false // Mặc định là user thường
    });

    await newUser.save();

    // Generate token
    const token = jwt.sign(
      { 
        id: newUser._id,
        email: newUser.email,
        isAdmin: newUser.isAdmin
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return success with user info
    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        isAdmin: newUser.isAdmin
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Lỗi khi đăng ký', details: err.message });
  }
});

module.exports = router;
