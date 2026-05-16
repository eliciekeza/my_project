const express = require('express');
const router = express.Router();
const SparePart = require('../models/SparePart');
const StockIn = require('../models/StockIn');
const StockOut = require('../models/StockOut');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// GET /api/reports/daily-stock-status
// Returns: spare name, stored quantity, stockout quantity, remaining quantity
router.get('/daily-stock-status', async (req, res) => {
  try {
    const { date } = req.query;

    // Default to today
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const spareParts = await SparePart.find();

    const report = await Promise.all(
      spareParts.map(async (part) => {
        // Total stocked out for this day
        const stockOutRecords = await StockOut.find({
          sparePart: part._id,
          stockOutDate: { $gte: startOfDay, $lte: endOfDay },
        });

        const dailyStockOutQty = stockOutRecords.reduce(
          (sum, r) => sum + r.stockOutQuantity,
          0
        );

        // Total stocked in for this day
        const stockInRecords = await StockIn.find({
          sparePart: part._id,
          stockInDate: { $gte: startOfDay, $lte: endOfDay },
        });

        const dailyStockInQty = stockInRecords.reduce(
          (sum, r) => sum + r.stockInQuantity,
          0
        );

        return {
          sparePartId: part._id,
          spareName: part.name,
          category: part.category,
          storedQuantity: part.quantity,
          dailyStockIn: dailyStockInQty,
          dailyStockOut: dailyStockOutQty,
          remainingQuantity: part.quantity,
          unitPrice: part.unitPrice,
          totalValue: part.totalPrice,
        };
      })
    );

    res.json({ date: targetDate.toISOString().split('T')[0], data: report });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/reports/daily-stockout
// Returns daily stock-out report
router.get('/daily-stockout', async (req, res) => {
  try {
    const { date } = req.query;

    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const stockOuts = await StockOut.find({
      stockOutDate: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('sparePart')
      .sort({ stockOutDate: -1 });

    const totalRevenue = stockOuts.reduce((sum, r) => sum + r.stockOutTotalPrice, 0);
    const totalQty = stockOuts.reduce((sum, r) => sum + r.stockOutQuantity, 0);

    res.json({
      date: targetDate.toISOString().split('T')[0],
      totalRecords: stockOuts.length,
      totalQuantityOut: totalQty,
      totalRevenue,
      data: stockOuts,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
