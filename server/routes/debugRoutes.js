const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');

router.get('/check-indexes', async (req, res) => {
  try {
    const collection = Brand.collection;
    const indexes = await collection.indexes();
    res.json(indexes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/reset-indexes', async (req, res) => {
  try {
    // Drop all indexes except _id
    await Brand.collection.dropIndexes();
    
    // Force mongoose to recreate indexes
    await Brand.init();
    
    // Get new indexes
    const indexes = await Brand.collection.indexes();
    
    res.json({ 
      message: 'Indexes reset successfully',
      indexes 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;