import mongoose from 'mongoose';

export const validateProductInput = (req, res, next) => {
  const { name, category, price, stock, mrp } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Valid product name is required' });
  }

  if (!category || typeof category !== 'string' || !category.trim()) {
    return res.status(400).json({ success: false, message: 'Valid product category is required' });
  }

  if (price === undefined || isNaN(price) || Number(price) < 0) {
    return res.status(400).json({ success: false, message: 'Valid non-negative price is required' });
  }

  if (mrp !== undefined && mrp !== null && (isNaN(mrp) || Number(mrp) < Number(price))) {
    return res.status(400).json({ success: false, message: 'MRP must be greater than or equal to price' });
  }

  if (stock !== undefined && (isNaN(stock) || Number(stock) < 0 || !Number.isInteger(Number(stock)))) {
    return res.status(400).json({ success: false, message: 'Stock must be a non-negative integer' });
  }

  next();
};

export const validateOrderInput = (req, res, next) => {
  const { customer, items } = req.body;

  if (!customer || typeof customer !== 'object') {
    return res.status(400).json({ success: false, message: 'Customer details are required' });
  }

  const { name, phone, address } = customer;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Customer name is required' });
  }

  if (!phone || typeof phone !== 'string' || !phone.trim() || phone.trim().length < 7) {
    return res.status(400).json({ success: false, message: 'Valid phone number is required (at least 7 digits)' });
  }

  if (!address || typeof address !== 'string' || !address.trim() || address.trim().length < 5) {
    return res.status(400).json({ success: false, message: 'Valid delivery address is required (at least 5 characters)' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
  }

  for (const item of items) {
    if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
      return res.status(400).json({ success: false, message: `Invalid product ID in order items: ${item.productId}` });
    }
    if (!item.quantity || isNaN(item.quantity) || Number(item.quantity) <= 0 || !Number.isInteger(Number(item.quantity))) {
      return res.status(400).json({ success: false, message: 'Item quantity must be a positive integer' });
    }
  }

  next();
};

export const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: `Invalid identifier: ${id}` });
    }
    next();
  };
};
