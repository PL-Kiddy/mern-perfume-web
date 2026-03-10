const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    rating: { 
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    edited: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const perfumeSchema = new mongoose.Schema(
  {
    perfumeName: { type: String, required: true },
    uri: { type: String, required: true },
    price: { type: Number, required: true },
    concentration: { 
      type: String,
      required: true,
      enum: ['Extrait', 'EDP', 'EDT']
    },
    description: { type: String, required: true },
    ingredients: { type: String, required: true },
    volume: { type: Number, required: true },
    targetAudience: { 
      type: String,
      required: true,
      enum: ['male', 'female', 'unisex']
    },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
    comments: [commentSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Perfume', perfumeSchema);
