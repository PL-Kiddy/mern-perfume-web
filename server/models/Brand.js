const mongoose = require('mongoose');

// Simple Brand schema without any normalized field or unique index.
// We intentionally removed the brandNameNormalized field and any unique
// index to allow duplicate brand names per user request.
const brandSchema = new mongoose.Schema({
  brandName: { type: String, required: true },
  country: { type: String },
  description: { type: String },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Brand', brandSchema);
