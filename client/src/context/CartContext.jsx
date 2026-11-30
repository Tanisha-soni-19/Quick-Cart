import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useNotification } from './NotificationContext.jsx';
import { validateCoupon as apiValidateCoupon } from '../api/ordersApi.js';

const CartContext = createContext(null);

const STORAGE_KEY = 'quickcart_cart_v1';
const FREE_DELIVERY_THRESHOLD = 500;
const FIXED_DELIVERY_FEE = 15;

export const CartProvider = ({ children }) => {
  const { addToast } = useNotification();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Load from localStorage safely
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // validate item structure
          return parsed.filter(
            (item) => item && item.product && item.product._id && typeof item.quantity === 'number' && item.quantity > 0
          );
        }
      }
    } catch (e) {
      console.warn('Failed to parse cart from localStorage, initializing fresh cart.', e);
    }
    return [];
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  const getItemQuantity = (productId) => {
    const found = cartItems.find((item) => item.product._id === productId);
    return found ? found.quantity : 0;
  };

  const addToCart = (product, qty = 1) => {
    if (!product || !product._id) return;

    if (product.stock <= 0) {
      addToast(`"${product.name}" is currently out of stock.`, 'error');
      return;
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        const newQty = existing.quantity + qty;
        if (newQty > product.stock) {
          addToast(`Maximum available stock (${product.stock}) reached for ${product.name}`, 'info');
          return prev.map((item) =>
            item.product._id === product._id ? { ...item, quantity: product.stock } : item
          );
        }
        return prev.map((item) =>
          item.product._id === product._id ? { ...item, quantity: newQty } : item
        );
      } else {
        const addQty = Math.min(qty, product.stock);
        addToast(`Added "${product.name}" to cart`, 'success');
        return [...prev, { product, quantity: addQty }];
      }
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product._id === productId);
      if (!existing) return prev;

      if (newQuantity <= 0) {
        addToast(`Removed "${existing.product.name}" from cart`, 'info');
        return prev.filter((item) => item.product._id !== productId);
      }

      const availableStock = existing.product.stock;
      if (newQuantity > availableStock) {
        addToast(`Cannot add more than ${availableStock} units of ${existing.product.name}`, 'info');
        return prev.map((item) =>
          item.product._id === productId ? { ...item, quantity: availableStock } : item
        );
      }

      return prev.map((item) =>
        item.product._id === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product._id === productId);
      if (existing) {
        addToast(`Removed "${existing.product.name}" from cart`, 'info');
      }
      return prev.filter((item) => item.product._id !== productId);
    });
  };

  const clearCart = () => {
    setCartItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  // Calculations
  const { subtotal, totalItemsCount } = useMemo(() => {
    let sub = 0;
    let count = 0;
    for (const item of cartItems) {
      sub += item.product.price * item.quantity;
      count += item.quantity;
    }
    return {
      subtotal: Number(sub.toFixed(2)),
      totalItemsCount: count,
    };
  }, [cartItems]);

  let deliveryFee = totalItemsCount === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FIXED_DELIVERY_FEE;

  // Coupon application logic
  const discountAmount = useMemo(() => {
    if (!appliedCoupon || totalItemsCount === 0) return 0;
    if (appliedCoupon.discountType === 'free_delivery') {
      return deliveryFee; // waives delivery fee
    }
    return Math.min(subtotal, appliedCoupon.discount || 0);
  }, [appliedCoupon, subtotal, deliveryFee, totalItemsCount]);

  if (appliedCoupon && appliedCoupon.discountType === 'free_delivery') {
    deliveryFee = 0;
  }

  const grandTotal = Math.max(0, Number((subtotal - discountAmount + deliveryFee).toFixed(2)));
  const amountNeededForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const applyCoupon = async (code) => {
    if (!code || !code.trim()) {
      addToast('Please enter a coupon code', 'error');
      return false;
    }
    try {
      const res = await apiValidateCoupon(code.trim(), subtotal);
      if (res.success && res.data) {
        setAppliedCoupon(res.data);
        addToast(res.data.message || `Coupon ${res.data.code} applied!`, 'success');
        return true;
      }
    } catch (err) {
      addToast(err.message || 'Invalid coupon code', 'error');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    addToast('Coupon removed', 'info');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
        subtotal,
        deliveryFee,
        discountAmount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        grandTotal,
        totalItemsCount,
        freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
        amountNeededForFreeDelivery,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
