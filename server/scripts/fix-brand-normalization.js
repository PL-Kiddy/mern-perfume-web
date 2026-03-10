require('dotenv').config();
const mongoose = require('mongoose');
const Brand = require('../models/Brand');

async function fixBrandNormalization() {
  try {
    // Kết nối database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Đã kết nối MongoDB');

    // Lấy tất cả brands
    const brands = await Brand.find({});
    console.log(`Tìm thấy ${brands.length} thương hiệu`);

    // Map để theo dõi các tên đã chuẩn hóa
    const normalizedMap = new Map();
    const duplicates = [];

    // Kiểm tra và cập nhật từng brand
    for (const brand of brands) {
      const normalized = brand.brandName.trim()
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ');

      // Kiểm tra trùng lặp
      if (normalizedMap.has(normalized)) {
        duplicates.push({
          original: normalizedMap.get(normalized),
          duplicate: {
            id: brand._id,
            name: brand.brandName,
            country: brand.country
          }
        });
        continue;
      }

      normalizedMap.set(normalized, {
        id: brand._id,
        name: brand.brandName,
        country: brand.country
      });

      // Cập nhật brandNameNormalized
      brand.brandNameNormalized = normalized;
      await brand.save();
      console.log(`Đã chuẩn hóa: ${brand.brandName} -> ${normalized}`);
    }

    // Báo cáo kết quả
    if (duplicates.length > 0) {
      console.log('\nPhát hiện thương hiệu trùng lặp:');
      duplicates.forEach(({ original, duplicate }) => {
        console.log(`\nThương hiệu gốc: ${original.name} (${original.country || 'N/A'})`);
        console.log(`Trùng với: ${duplicate.name} (${duplicate.country || 'N/A'})`);
        console.log(`ID trùng lặp: ${duplicate.id}`);
      });
      console.log('\nVui lòng xử lý các thương hiệu trùng lặp trước khi tiếp tục.');
    } else {
      console.log('\nKhông phát hiện thương hiệu trùng lặp.');
      console.log('Đã chuẩn hóa tất cả thương hiệu thành công!');
    }

  } catch (error) {
    console.error('Lỗi:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nĐã đóng kết nối MongoDB');
  }
}

fixBrandNormalization();