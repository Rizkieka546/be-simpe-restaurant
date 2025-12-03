import Order from '../models/Order.js'

const generateOrderNumber = async () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  const start = new Date(year, now.getMonth(), 1);
  const end = new Date(year, now.getMonth() + 1, 1);

  const count = await Order.countDocuments({
    createdAt: { $gte: start, $lt: end }
  });

  const seq = String(count + 1).padStart(5, '0'); 
  return `INV-${year}-${month}-${seq}`;
};

export default generateOrderNumber;
