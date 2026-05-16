const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Spare part name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      default: function () {
        return this.quantity * this.unitPrice;
      },
    },
  },
  { timestamps: true }
);

// Auto-calculate totalPrice before saving
sparePartSchema.pre('save', function (next) {
  this.totalPrice = this.quantity * this.unitPrice;
  next();
});

sparePartSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.quantity !== undefined && update.unitPrice !== undefined) {
    update.totalPrice = update.quantity * update.unitPrice;
  }
  next();
});

module.exports = mongoose.model('SparePart', sparePartSchema);
