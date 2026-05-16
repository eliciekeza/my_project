const express = require('express');
const router = express.Router();
const StockIn = require('../models/StockIn');
const SparePart = require('../models/SparePart');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// POST /api/stock-in - Create stock-in record
router.post('/', async (req, res) => {
  try {
    const { sparePartId, stockInQuantity, stockInDate } = req.body;

    if (!sparePartId || !stockInQuantity) {
      return res.status(400).json({ message: 'Spare part and quantity are required' });
    }

    const sparePart = await SparePart.findById(sparePartId);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found' });
    }

    // Create stock-in record
    const stockIn = new StockIn({
      sparePart: sparePartId,
      sparePartName: sparePart.name,
      stockInQuantity,
      stockInDate: stockInDate || Date.now(),
    });

    await stockIn.save();

    // Update spare part quantity
    sparePart.quantity += Number(stockInQuantity);
    sparePart.totalPrice = sparePart.quantity * sparePart.unitPrice;
    await sparePart.save();

    res.status(201).json({ message: 'Stock-in recorded successfully', data: stockIn });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/stock-in - Get all stock-in records
router.get('/', async (req, res) => {
  try {
    const stockIns = await StockIn.find().populate('sparePart').sort({ stockInDate: -1 });
    res.json({ data: stockIns });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
