import Order from '../models/Order.js';
import Menu from '../models/Menu.js';
import generateOrderNumber from '../utils/generateOrderNumber.js';
import { getIO } from '../socketInstance.js';

export const createOrder = async (req, res) => {
  try {
    const { orderType, tableNumber, customerName, items } = req.body;
    if (!orderType || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'orderType and items are required' });
    }
    if (!tableNumber && !customerName) {
      return res.status(400).json({ message: 'Either tableNumber or customerName is required' });
    }

    // validate items and snapshot price/name
    const populatedItems = [];
    let total = 0;
    for (const it of items) {
      const menu = await Menu.findById(it.menuId);
      if (!menu) return res.status(400).json({ message: `Menu ${it.menuId} not found` });
      if (!menu.isAvailable) return res.status(400).json({ message: `Menu ${menu.name} is not available` });

      const qty = it.qty && it.qty > 0 ? it.qty : 1;
      const price = menu.price;
      populatedItems.push({
        menuId: menu._id,
        name: menu.name,
        qty,
        note: it.note || '',
        price
      });
      total += price * qty;
    }

    const orderNumber = await generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      orderType,
      tableNumber: tableNumber || null,
      customerName: customerName || null,
      items: populatedItems,
      total,
      createdBy: req.user.id
    });

    const io = getIO
    io.emit('newOrder', order)

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listOrdersForKitchen = async (req, res) => {
  try {
    const orders = await Order.find({ status: { $in: ['pending', 'preparing'] } }).sort({ createdAt: 1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listOrdersForCashier = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['pending', 'preparing', 'ready', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status, ...(status === 'completed' ? { paidAt: new Date() } : {}) },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const io = getIO();
    io.emit('orderStatusChanged', order)

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
