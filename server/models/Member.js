const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  YOB: { type: Number, required: true },
  gender: { type: Boolean, required: true }, // true for male, false for female
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
