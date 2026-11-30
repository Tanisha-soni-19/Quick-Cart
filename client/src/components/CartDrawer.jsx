import React, { useEffect } from 'react';
import { X, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import CartItem from './CartItem.jsx';
import PriceSummary from './PriceSummary.jsx';
import CouponSection from './CouponSection.jsx';
import EmptyState from './EmptyState.jsx';
import { formatINR } from '../utils/currency.js';

export const CartDrawer = ({ onNavigateCheckout, onNavigateCart }) => {
  const {
    isCartOpen,
    setIsCartOpen,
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

  // Close drawer on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isCartOpen) {
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-gray-900 text-base">
                My Cart ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {cartItems.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-gray-400 hover:text-rose-600 flex items-center gap-1 px-2 py-1 rounded hover:bg-rose-50 transition-colors"
                  title="Clear all items from cart"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cartItems.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="Your cart is empty"
                description="Explore our fresh fruits, vegetables, dairy, and snacks to start filling your bag!"
                actionText="Start Shopping"
                onAction={() => setIsCartOpen(false)}
              />
            ) : (
              <>
                {/* Cart Items List */}
                <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm divide-y divide-gray-100">
                  {cartItems.map((item) => (
                    <CartItem
                      key={item.product._id}
                      item={item}
                      onUpdateQuantity={updateQuantity}
                      onRemove={removeFromCart}
                    />
                  ))}
                </div>

                {/* Coupon promo codes section */}
                <CouponSection />

                {/* Price Summary Breakdown */}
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
              </>
            )}
          </div>

          {/* Footer with Checkout CTA */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-white">
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  if (onNavigateCheckout) onNavigateCheckout();
                }}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-between transition-all active:scale-[0.99]"
              >
                <div className="text-left">
                  <span className="text-xs uppercase font-medium text-emerald-100 block">Total</span>
                  <span className="text-base">{formatINR(grandTotal)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
