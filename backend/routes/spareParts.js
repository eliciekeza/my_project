const express = require('express');
const router = express.Router();
const SparePart = require('../models/SparePart');
const { requireAuth } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);

// POST /api/spare-parts - Create spare part
router.post('/', async (req, res) => {
  try {
    const { name, category, quantity, unitPrice } = req.body;

    if (!name || !category || quantity === undefined || !unitPrice) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const sparePart = new SparePart({
      name,
      category,
      quantity,
      unitPrice,
    });

    await sparePart.save();
    res.status(201).json({ message: 'Spare part created successfully', data: sparePart });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/spare-parts - Get all spare parts
router.get('/', async (req, res) => {
  try {
    const spareParts = await SparePart.find().sort({ createdAt: -1 });
    res.json({ data: spareParts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/spare-parts/:id - Get single spare part
router.get('/:id', async (req, res) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found' });
    }
    res.json({ data: sparePart });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
