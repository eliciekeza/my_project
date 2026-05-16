const express = require('express');
const router = express.Router();
const StockOut = require('../models/StockOut');
const SparePart = require('../models/SparePart');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// POST /api/stock-out - Create stock-out record
router.post('/', async (req, res) => {
  try {
    const { sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;

    if (!sparePartId || !stockOutQuantity || !stockOutUnitPrice) {
      return res.status(400).json({ message: 'Spare part, quantity, and unit price are required' });
    }

    const sparePart = await SparePart.findById(sparePartId);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found' });
    }

    if (sparePart.quantity < stockOutQuantity) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${sparePart.quantity}`,
      });
    }

    const stockOut = new StockOut({
      sparePart: sparePartId,
      sparePartName: sparePart.name,
      stockOutQuantity,
      stockOutUnitPrice,
      stockOutDate: stockOutDate || Date.now(),
    });

    await stockOut.save();

    // Deduct from spare part quantity
    sparePart.quantity -= Number(stockOutQuantity);
    sparePart.totalPrice = sparePart.quantity * sparePart.unitPrice;
    await sparePart.save();

    res.status(201).json({ message: 'Stock-out recorded successfully', data: stockOut });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/stock-out - Get all stock-out records
router.get('/', async (req, res) => {
  try {
    const stockOuts = await StockOut.find().populate('sparePart').sort({ stockOutDate: -1 });
    res.json({ data: stockOuts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/stock-out/:id - Get single stock-out record
router.get('/:id', async (req, res) => {
  try {
    const stockOut = await StockOut.findById(req.params.id).populate('sparePart');
    if (!stockOut) {
      return res.status(404).json({ message: 'Stock-out record not found' });
    }
    res.json({ data: stockOut });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/stock-out/:id - Update stock-out record
router.put('/:id', async (req, res) => {
  try {
    const { stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;

    const existingStockOut = await StockOut.findById(req.params.id);
    if (!existingStockOut) {
      return res.status(404).json({ message: 'Stock-out record not found' });
    }

    const sparePart = await SparePart.findById(existingStockOut.sparePart);
    if (!sparePart) {
      return res.status(404).json({ message: 'Associated spare part not found' });
    }

    // Restore old quantity first
    sparePart.quantity += Number(existingStockOut.stockOutQuantity);

    // Check if new quantity is available
    if (sparePart.quantity < stockOutQuantity) {
      // Revert
      sparePart.quantity -= Number(existingStockOut.stockOutQuantity);
      return res.status(400).json({
        message: `Insufficient stock. Available after reverting: ${sparePart.quantity}`,
      });
    }

    // Apply new quantity
    sparePart.quantity -= Number(stockOutQuantity);
    sparePart.totalPrice = sparePart.quantity * sparePart.unitPrice;
    await sparePart.save();

    // Update stock-out record
    existingStockOut.stockOutQuantity = stockOutQuantity;
    existingStockOut.stockOutUnitPrice = stockOutUnitPrice;
    existingStockOut.stockOutTotalPrice = stockOutQuantity * stockOutUnitPrice;
    if (stockOutDate) existingStockOut.stockOutDate = stockOutDate;
    await existingStockOut.save();

    res.json({ message: 'Stock-out updated successfully', data: existingStockOut });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/stock-out/:id - Delete stock-out record
router.delete('/:id', async (req, res) => {
  try {
    const stockOut = await StockOut.findById(req.params.id);
    if (!stockOut) {
      return res.status(404).json({ message: 'Stock-out record not found' });
    }

    // Restore quantity to spare part
    const sparePart = await SparePart.findById(stockOut.sparePart);
    if (sparePart) {
      sparePart.quantity += Number(stockOut.stockOutQuantity);
      sparePart.totalPrice = sparePart.quantity * sparePart.unitPrice;
      await sparePart.save();
    }

    await StockOut.findByIdAndDelete(req.params.id);
    res.json({ message: 'Stock-out record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
