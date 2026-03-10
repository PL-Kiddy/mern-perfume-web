const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
require('dotenv').config();

// Kết nối MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// Import model Member
const Member = require('./models/Member');

async function createAdmin() {
  try {
    // Kiểm tra xem admin đã tồn tại chưa
    const existingAdmin = await Member.findOne({ email: 'admin@example.com' });
    if (existingAdmin) {
      console.log('Admin account already exists');
      process.exit(0);
    }

    // Tạo mật khẩu mã hóa
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Tạo tài khoản admin
    const admin = new Member({
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      YOB: 1990,
      gender: true,
      isAdmin: true
    });

    await admin.save();
    console.log('Admin account created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
}

createAdmin();