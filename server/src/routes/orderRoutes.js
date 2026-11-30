import express from 'express';
import {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  validateCoupon,
  AVAILABLE_COUPONS,
} from '../controllers/orderController.js';
import { validateOrderInput, validateObjectId } from '../middleware/validate.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/orders', validateOrderInput, createOrder);
router.post('/orders/validate-coupon', validateCoupon);
router.get('/coupons', (req, res) => {
  res.status(200).json({
    success: true,
    data: Object.values(AVAILABLE_COUPONS),
  });
});
router.get('/orders/:id', validateObjectId('id'), getOrderById);

// Admin endpoints
router.get('/orders', protectAdmin, getAllOrders);
router.patch('/orders/:id/status', protectAdmin, validateObjectId('id'), updateOrderStatus);

export default router;
