import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, CheckCircle2, AlertCircle, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { createOrder } from '../api/ordersApi.js';
import PriceSummary from '../components/PriceSummary.jsx';
import CouponSection from '../components/CouponSection.jsx';
import { formatINR } from '../utils/currency.js';

export const Checkout = ({ onNavigateHome, onOrderPlaced }) => {
  const {
    cartItems,
    clearCart,
    subtotal,
    deliveryFee,
    discountAmount,
    appliedCoupon,
    grandTotal,
    freeDeliveryThreshold,
    amountNeededForFreeDelivery,
    totalItemsCount,
  } = useCart();
  const { addToast } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-sm text-gray-500 mb-6">
          Add items to your cart before proceeding to checkout.
        </p>
        <button
          onClick={onNavigateHome}
          className="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all shadow-md"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (formData.phone.trim().replace(/\D/g, '').length < 7) {
      newErrors.phone = 'Please enter a valid phone number (at least 7 digits)';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required';
    } else if (formData.address.trim().length < 5) {
      newErrors.address = 'Please provide full address with house/flat number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    setServerError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      addToast('Please fill in all required delivery fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      // Build order payload per TRD specification
      const orderPayload = {
        customer: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          notes: formData.notes.trim(),
        },
        items: cartItems.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        })),
        couponCode: appliedCoupon?.code || '',
        paymentMethod,
      };

      const response = await createOrder(orderPayload);

      if (response.success && response.data) {
        addToast('Order placed successfully!', 'success');
        // Clear cart only after confirmed backend order creation
        clearCart();
        // Transition to success screen with returned order data
        onOrderPlaced(response.data);
      } else {
        throw new Error(response.message || 'Failed to place order.');
      }
    } catch (err) {
      console.error('Order placement error:', err);
      const errMsg = err.message || 'Something went wrong while placing your order.';
      setServerError(errMsg);
      addToast(errMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button */}
      <button
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500 hover:text-emerald-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store</span>
      </button>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Checkout & Delivery</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Complete your delivery details to confirm your 8-minute order
        </p>
      </div>

      {/* Demo Checkout Banner */}
      <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <div className="p-1 rounded-full bg-amber-200 text-amber-800 flex-shrink-0 mt-0.5">
          <Truck className="w-4 h-4" />
        </div>
        <div className="text-xs sm:text-sm text-amber-900">
          <strong className="font-bold">Simulated Quick-Commerce Demo:</strong> This is a learning demo application.
          No actual card charge or live courier will be dispatched. Orders are saved into MongoDB for tracking demonstration.
        </div>
      </div>

      {serverError && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <div className="border rounded-2xl p-4 mb-4">
              <h3 className="font-bold text-sm mb-3">Payment method</h3>
              <div className="grid sm:grid-cols-3 gap-2">
                {[{value:'COD',label:'Cash on Delivery'},{value:'UPI_DEMO',label:'UPI (Demo)'},{value:'CARD_DEMO',label:'Card (Demo)'}].map((opt) => (
                  <label key={opt.value} className={`border rounded-xl p-3 cursor-pointer text-sm ${paymentMethod === opt.value ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200'}`}>
                    <input type="radio" name="paymentMethod" checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} className="mr-2" />{opt.label}
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Online payments are simulated for this academic demo.</p>
            </div>
            <h2 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">1</span>
              Delivery Address & Contact
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Priya Sharma"
                  className={`w-full px-3.5 py-2.5 text-sm bg-gray-50 rounded-xl border outline-none transition-all ${
                    errors.name
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                      : 'border-gray-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'
                  }`}
                  disabled={isSubmitting}
                />
                {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  className={`w-full px-3.5 py-2.5 text-sm bg-gray-50 rounded-xl border outline-none transition-all ${
                    errors.phone
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                      : 'border-gray-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'
                  }`}
                  disabled={isSubmitting}
                />
                {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Complete Delivery Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
                placeholder="Flat / House no, Building name, Street, Landmark, Bengaluru, 560001"
                className={`w-full px-3.5 py-2.5 text-sm bg-gray-50 rounded-xl border outline-none transition-all ${
                  errors.address
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                    : 'border-gray-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'
                }`}
                disabled={isSubmitting}
              ></textarea>
              {errors.address && <p className="text-[11px] text-rose-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="e.g. Leave with security guard, or Ring doorbell"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 rounded-xl border border-gray-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                disabled={isSubmitting}
              />
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h2 className="text-base font-bold text-gray-900 pb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                Payment Method
              </h2>
              <div className="p-3.5 rounded-xl border-2 border-emerald-600 bg-emerald-50/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full border-4 border-emerald-600 bg-white"></div>
                  <div>
                    <span className="text-sm font-bold text-gray-900 block">Cash / UPI on Demo Delivery</span>
                    <span className="text-xs text-gray-500">Pay conveniently after receiving groceries</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                  FREE
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 px-6 rounded-2xl text-white font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] shadow-emerald-200'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Verifying stock & placing order...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Place Order • {formatINR(grandTotal)}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Order Items & Price Summary */}
        <div className="space-y-4">
          <CouponSection />

          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Order Items ({totalItemsCount})</h3>
            <div className="max-h-60 overflow-y-auto divide-y divide-gray-50 pr-1 text-xs">
              {cartItems.map((item) => (
                <div key={item.product._id} className="py-2 flex items-center justify-between">
                  <div className="flex-1 pr-2 truncate">
                    <span className="font-semibold text-gray-800 block truncate">{item.product.name}</span>
                    <span className="text-gray-400 text-[10px]">{item.quantity} × {item.product.unit}</span>
                  </div>
                  <span className="font-bold text-gray-900 flex-shrink-0">
                    {formatINR(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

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
        </div>
      </div>
    </div>
  );
};

export default Checkout;
