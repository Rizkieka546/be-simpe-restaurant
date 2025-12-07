// models/Order.js
import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
  name: { type: String, required: true },
  qty: { type: Number, default: 1 },
  note: { type: String },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  orderType: { type: String, enum: ['dine-in', 'takeaway', 'delivery'], required: true },
  tableNumber: { type: String, default: null },
  customerName: { type: String, default: null },

  items: [orderItemSchema],
  total: { type: Number, required: true },

  // Status alur pesanan
  status: { 
    type: String, 
    enum: ['pending', 'preparing', 'ready', 'completed'],
    default: 'pending' 
  },

  // Pembayaran
  paymentMethod: { 
    type: String, 
    enum: ['cash', 'qris', 'transfer'],
    default: null 
  },
  paymentStatus: { 
    type: String, 
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'unpaid' 
  },
  paidAt: { type: Date, default: null },

  // Cancel / Void
  isCancelled: { type: Boolean, default: false },
  cancelReason: { type: String, default: null },
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  cancelledAt: { type: Date, default: null },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, 
{ timestamps: true });


const Order = mongoose.model('Order', orderSchema);
export default Order;
