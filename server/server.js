const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err.message));

const perfumeRoutes = require('./routes/perfumeRoutes');
const authRoutes = require('./routes/authRoutes');
const brandRoutes = require('./routes/brandRoutes');
const memberRoutes = require('./routes/memberRoutes');
const debugRoutes = require('./routes/debugRoutes');

// API routes
// Log middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    console.log('Body:', req.body);
    next();
});

app.use('/api/auth', authRoutes); // Đặt route auth lên đầu
app.use('/api/perfumes', perfumeRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/debug', debugRoutes);

app.get('/', (req, res) => {
  res.send('API đang hoạt động');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Không tìm thấy route' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
