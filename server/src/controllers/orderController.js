import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const FIXED_DELIVERY_FEE = 15; // INR 15 delivery fee; free delivery above INR 500
const FREE_DELIVERY_THRESHOLD = 500;

export const AVAILABLE_COUPONS = {
  QUICK50: {
    code: 'QUICK50',
    minSubtotal: 199,
    discountType: 'flat',
    discountValue: 50,
    description: 'Flat ₹50 OFF on orders above ₹199',
  },
  BLINK10: {
    code: 'BLINK10',
    minSubtotal: 150,
    discountType: 'percentage',
    discountValue: 10,
    maxDiscount: 100,
    description: '10% OFF up to ₹100 on orders above ₹150',
  },
  FREEDEL: {
    code: 'FREEDEL',
    minSubtotal: 99,
    discountType: 'free_delivery',
    discountValue: FIXED_DELIVERY_FEE,
    description: 'FREE Delivery on any order above ₹99',
  },
  WELCOME100: {
    code: 'WELCOME100',
    minSubtotal: 499,
    discountType: 'flat',
    discountValue: 100,
    description: 'Flat ₹100 OFF on orders above ₹499',
  },
};

// @desc    Validate a promo coupon code
// @route   POST /api/orders/validate-coupon
// @access  Public
export const validateCoupon = async (req, res) => {
  const { code, subtotal } = req.body;

  if (!code || typeof code !== 'string') {
    return res.status(400).json({ success: false, message: 'Please provide a coupon code' });
  }

  const cleanCode = code.trim().toUpperCase();
  const coupon = AVAILABLE_COUPONS[cleanCode];

  if (!coupon) {
    return res.status(404).json({
      success: false,
      message: `Coupon code "${cleanCode}" is invalid or expired`,
    });
  }

  const sub = Number(subtotal) || 0;
  if (sub < coupon.minSubtotal) {
    return res.status(400).json({
      success: false,
      message: `Minimum order amount of ₹${coupon.minSubtotal} required for ${cleanCode}`,
    });
  }

  let discount = 0;
  if (coupon.discountType === 'flat') {
    discount = coupon.discountValue;
  } else if (coupon.discountType === 'percentage') {
    discount = Math.min(coupon.maxDiscount, Math.round((sub * coupon.discountValue) / 100));
  } else if (coupon.discountType === 'free_delivery') {
    discount = FIXED_DELIVERY_FEE;
  }

  return res.status(200).json({
    success: true,
    data: {
      code: coupon.code,
      discount,
      discountType: coupon.discountType,
      description: coupon.description,
      message: `Coupon "${coupon.code}" applied successfully!`,
    },
  });
};

// @desc    Create a new order with server-side validation and atomic stock decrement
// @route   POST /api/orders
// @access  Public
export const createOrder = async (req, res, next) => {
  const decrementedItems = [];

  try {
    const { customer, items, couponCode, paymentMethod = 'COD' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    if (!['COD', 'UPI_DEMO', 'CARD_DEMO'].includes(paymentMethod)) return res.status(400).json({ success: false, message: 'Invalid payment method.' });

    const verifiedItems = [];
    let subtotal = 0;

    // Step 1: Pre-validate all products before applying any stock changes
    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid product ID format: ${productId}`,
        });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${productId} does not exist`,
        });
      }

      if (!product.isActive) {
        return res.status(409).json({
          success: false,
          message: `Product "${product.name}" is currently inactive/unavailable.`,
        });
      }

      if (product.stock < quantity) {
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${quantity}`,
        });
      }
    }

    // Step 2: Atomically decrement stock for each item
    for (const item of items) {
      const { productId, quantity } = item;

      // Atomic conditional update to guard against race conditions
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, isActive: true, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        // Rollback any previously decremented items
        for (const dec of decrementedItems) {
          await Product.findByIdAndUpdate(dec.productId, { $inc: { stock: dec.quantity } });
        }

        return res.status(409).json({
          success: false,
          message: 'Item stock changed during checkout. Please review your cart and try again.',
        });
      }

      decrementedItems.push({ productId, quantity });

      const unitPrice = updatedProduct.price;
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      subtotal += lineTotal;

      verifiedItems.push({
        productId: updatedProduct._id,
        name: updatedProduct.name,
        unit: updatedProduct.unit,
        imageUrl: updatedProduct.imageUrl,
        quantity,
        unitPrice,
        lineTotal,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    let deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FIXED_DELIVERY_FEE;
    let discount = 0;
    let appliedCoupon = '';

    // Validate and apply coupon if provided
    if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const coupon = AVAILABLE_COUPONS[cleanCoupon];
      if (coupon && subtotal >= coupon.minSubtotal) {
        appliedCoupon = coupon.code;
        if (coupon.discountType === 'flat') {
          discount = coupon.discountValue;
        } else if (coupon.discountType === 'percentage') {
          discount = Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.discountValue) / 100));
        } else if (coupon.discountType === 'free_delivery') {
          deliveryFee = 0;
          discount = FIXED_DELIVERY_FEE;
        }
      }
    }

    const total = Math.max(0, Number((subtotal - discount + deliveryFee).toFixed(2)));

    const order = new Order({
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        notes: customer.notes ? customer.notes.trim() : '',
      },
      items: verifiedItems,
      subtotal,
      discount,
      couponCode: appliedCoupon,
      deliveryFee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
      status: 'Pending',
    });

    const savedOrder = await order.save();

    return res.status(201).json({
      success: true,
      data: {
        orderId: savedOrder._id,
        subtotal: savedOrder.subtotal,
        discount: savedOrder.discount,
        couponCode: savedOrder.couponCode,
        deliveryFee: savedOrder.deliveryFee,
        total: savedOrder.total,
        status: savedOrder.status,
        paymentMethod: savedOrder.paymentMethod,
        paymentStatus: savedOrder.paymentStatus,
        customer: savedOrder.customer,
        items: savedOrder.items,
        createdAt: savedOrder.createdAt,
      },
    });
  } catch (error) {
    // In case of any unexpected failure, roll back any decremented stock
    for (const dec of decrementedItems) {
      await Product.findByIdAndUpdate(dec.productId, { $inc: { stock: dec.quantity } });
    }
    next(error);
  }
};

// @desc    Get order details for demo tracking
// @route   GET /api/orders/:id
// @access  Public (Lookup with optional phone verification query parameter)
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { phone } = req.query;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found with the specified ID',
      });
    }

    // If phone parameter provided, verify it matches
    if (phone && phone.trim()) {
      const cleanInput = phone.trim().replace(/\D/g, '');
      const cleanOrderPhone = order.customer.phone.replace(/\D/g, '');
      if (cleanInput !== cleanOrderPhone && !cleanOrderPhone.endsWith(cleanInput)) {
        return res.status(403).json({
          success: false,
          message: 'Phone number does not match this order record.',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Admin Private
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, limit = 50, page = 1 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin only)
// @route   PATCH /api/orders/:id/status
// @access  Admin Private
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status. Allowed: ${allowedStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // If order was cancelled and previous status was not cancelled, restore stock
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.status = status;
    const updatedOrder = await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};
