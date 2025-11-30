import Order from '../models/Order.js'

const generateOrderNumber = async () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastOrder = await Order.findOne({
        orderNumber: new RegExp(`INV-${year}-${month}-`)
    }).sort({ orderNumber: -1 });

    let nextNumber = 1;
    if (lastOrder && lastOrder.orderNumber) {
        const lastNumber = parseInt(lastOrder.orderNumber.split('-').pop());
        nextNumber = lastNumber + 1;
    }

    return `INV-${year}-${month}-${String(nextNumber).padStart(4, '0')}`;
};

export const createOrder = async (req, res) => {
    try {
        const { customerName, tableNumber, items } = req.body;

        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const order = new Order({
            orderNumber: await generateOrderNumber(),
            customerName,
            tableNumber,
            cashierId: req.user._id,
            items,
            total
        });

        await order.save();
        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: `Error creating order`, error: error.message })
    }
};

export const getOrder = async (req, res) => {
    try {
        const { status } = req.query;

        let filter = {};

        if (status) {
            filter.orderStatus = status;
        }

        const orders = await Order.find(filter)
            .populate('cashierId', 'name')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error: error.message })
    }
};

export const updateOrderItemStatus = async (req, res) => {
  try {
    const { orderId, itemId } = req.params;
    const { status } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const item = order.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Log status change
    const statusLog = new OrderStatusLog({
      orderId,
      itemId,
      changedBy: req.user._id,
      from: item.status,
      to: status
    });
    await statusLog.save();

    // Update item status
    item.status = status;

    // Check if all items are done
    const allDone = order.items.every(item => item.status === 'done');
    if (allDone) {
      order.orderStatus = 'done';
    } else if (order.items.some(item => item.status === 'cooking')) {
      order.orderStatus = 'cooking';
    }

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error updating item status', error: error.message });
  }
};

export const processPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { amount, method } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Order already paid' });
    }

    // Create payment record
    const payment = new Payment({
      orderId,
      amount,
      method
    });
    await payment.save();

    // Update order status
    order.paymentStatus = 'paid';
    await order.save();

    res.json({ order, payment });
  } catch (error) {
    res.status(500).json({ message: 'Error processing payment', error: error.message });
  }
};