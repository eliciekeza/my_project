const mongoose = require('mongoose');

const stockOutSchema = new mongoose.Schema(
  {
    sparePart: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'Spare part reference is required'],
    },
    sparePartName: {
      type: String,
      required: true,
    },
    stockOutQuantity: {
      type: Number,
      required: [true, 'Stock-out quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    stockOutUnitPrice: {
      type: Number,
      required: [true, 'Stock-out unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    stockOutTotalPrice: {
      type: Number,
      default: function () {
        return this.stockOutQuantity * this.stockOutUnitPrice;
      },
    },
    stockOutDate: {
      type: Date,
      required: [true, 'Stock-out date is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Auto-calculate totalPrice before saving
stockOutSchema.pre('save', function (next) {
  this.stockOutTotalPrice = this.stockOutQuantity * this.stockOutUnitPrice;
  next();
});

module.exports = mongoose.model('StockOut', stockOutSchema);
