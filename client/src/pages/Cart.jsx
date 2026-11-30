import React from 'react';
import { ArrowLeft, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import CartItem from '../components/CartItem.jsx';
import PriceSummary from '../components/PriceSummary.jsx';
import CouponSection from '../components/CouponSection.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatINR } from '../utils/currency.js';

export const Cart = ({ onNavigateHome, onNavigateCheckout }) => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    discountAmount,
    appliedCoupon,
    grandTotal,
    totalItemsCount,
    freeDeliveryThreshold,
    amountNeededForFreeDelivery,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Looks like you haven't added anything to your cart yet. Discover fresh fruits, dairy, snacks and daily essentials."
          actionText="Start Shopping Now"
          onAction={onNavigateHome}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button */}
      <button
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500 hover:text-emerald-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Shopping Cart ({totalItemsCount} items)
          </h1>
          <p className="text-xs text-gray-500">Review your chosen groceries before placing order</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-gray-500 hover:text-rose-600 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left items column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm divide-y divide-gray-100">
            {cartItems.map((item) => (
              <CartItem
                key={item.product._id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>
        </div>

        {/* Right summary column */}
        <div className="space-y-4">
          <CouponSection />

          <PriceSummary
            subtotal={subtotal}
            deliveryFee={deliveryFee}
            discountAmount={discountAmount}
            appliedCoupon={appliedCoupon}
            grandTotal={grandTotal}
            freeDeliveryThreshold={freeDeliveryThreshold}
            amountNeededForFreeDelivery={amountNeededForFreeDelivery}
            totalItemsCount={totalItemsCount}
          />

          <button
            onClick={onNavigateCheckout}
            className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-between transition-all active:scale-[0.99]"
          >
            <div className="text-left">
              <span className="text-[11px] uppercase tracking-wider text-emerald-100 block">
                Total to Pay
              </span>
              <span className="text-lg">{formatINR(grandTotal)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
