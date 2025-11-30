import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import { createOrder, getOrder, processPayment, updateOrderItemStatus } from '../controllers/OrderController.js';


const router = express.Router();

router.post('/', auth, authorize('kasir', 'admin'), createOrder);
router.get('/', auth, getOrder);
router.patch('/:orderId/items/:itemId/status', auth, authorize('kitchen', 'admin'), updateOrderItemStatus);
router.post('/:orderId/payment', auth, authorize('kasir', 'admin'), processPayment);

export default router;