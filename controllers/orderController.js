import Order from '../models/Order.js';
import Menu from '../models/Menu.js';
import generateOrderNumber from '../utils/generateOrderNumber.js';
import { getIO } from '../socketInstance.js';

export const createOrder = async (req, res) => {
  try {
    const { orderType, tableNumber, customerName, items } = req.body;

    if (!orderType || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: 'orderType and items are required' });

    if (!tableNumber && !customerName)
      return res.status(400).json({ message: 'Either tableNumber or customerName is required' });

    // Validate & snapshot items
    const populatedItems = [];
    let total = 0;

    for (const it of items) {
      const menu = await Menu.findById(it.menuId);
      if (!menu) return res.status(400).json({ message: `Menu ${it.menuId} not found` });
      if (!menu.isAvailable) return res.status(400).json({ message: `Menu ${menu.name} is not available` });

      const qty = it.qty > 0 ? it.qty : 1;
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

    // FIX WebSocket
    const io = getIO();
    io.emit('newOrder', order);

    res.status(201).json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const editOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { items } = req.body;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status !== 'pending')
      return res.status(400).json({ message: 'Only pending orders can be edited' });

    // Validate & rebuild items
    const updatedItems = [];
    let newTotal = 0;

    for (const it of items) {
      const menu = await Menu.findById(it.menuId);
      if (!menu) return res.status(400).json({ message: `Menu ${it.menuId} not found` });

      const qty = it.qty > 0 ? it.qty : 1;
      updatedItems.push({
        menuId: menu._id,
        name: menu.name,
        qty,
        note: it.note || '',
        price: menu.price
      });

      newTotal += menu.price * qty;
    }

    order.items = updatedItems;
    order.total = newTotal;

    await order.save();

    const io = getIO();
    io.emit('orderUpdated', order);

    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status !== 'pending')
      return res.status(400).json({ message: 'Only pending orders can be cancelled' });

    order.isCancelled = true;
    order.cancelReason = reason;
    order.cancelledBy = req.user.id;
    order.cancelledAt = new Date();

    await order.save();

    const io = getIO();
    io.emit('orderCancelled', order);

    res.json({ message: 'Order cancelled', order });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const payOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { method } = req.body;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.isCancelled)
      return res.status(400).json({ message: 'Cannot pay cancelled order' });

    if (order.status !== 'ready')
      return res.status(400).json({ message: 'Order must be ready before payment' });

    order.paymentMethod = method;
    order.paymentStatus = 'paid';
    order.paidAt = new Date();
    order.status = 'completed';

    await order.save();

    const io = getIO();
    io.emit('orderPaid', order);

    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const listOrdersForKitchen = async (req, res) => {
  try {
    const orders = await Order.find({ 
      status: { $in: ['pending', 'preparing'] },
      isCancelled: false
    }).sort({ createdAt: 1 });

    res.json(orders);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listOrdersForCashier = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(orders);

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
