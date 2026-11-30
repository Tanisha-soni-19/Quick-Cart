import React, { useEffect } from 'react';
import { CheckCircle2, Clock, MapPin, Package, ArrowRight, Zap, Copy, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatINR } from '../utils/currency.js';
import { useNotification } from '../context/NotificationContext.jsx';

export const OrderSuccess = ({ orderData, onNavigateHome, onTrackOrder }) => {
  const { addToast } = useNotification();

  useEffect(() => {
    if (orderData) {
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0c831f', '#f8cb46', '#22c55e', '#3b82f6', '#ec4899'],
        });

        const timer = setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0.1, y: 0.7 },
            colors: ['#0c831f', '#f8cb46', '#10b981'],
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 0.9, y: 0.7 },
            colors: ['#0c831f', '#f8cb46', '#10b981'],
          });
        }, 350);

        return () => clearTimeout(timer);
      } catch (e) {
        console.warn('Confetti error:', e);
      }
    }
  }, [orderData]);

  if (!orderData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">No active order details</h2>
        <button
          onClick={onNavigateHome}
          className="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl"
        >
          Return to Store
        </button>
      </div>
    );
  }

  const { orderId, subtotal, deliveryFee, total, status, customer, items, createdAt } = orderData;

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderId);
    addToast('Order ID copied to clipboard!', 'info');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Success banner card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-md text-center mb-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full mb-3">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Arriving in 8 minutes</span>
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
          Order Placed Successfully!
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mb-6">
          Thank you, <span className="font-semibold text-gray-800">{customer?.name}</span>! Our quick partner is picking your items right now.
        </p>

        {/* Order ID Pill */}
        <div className="inline-flex items-center gap-2 bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl text-xs sm:text-sm text-gray-700 font-mono">
          <span>Order ID: <strong>{orderId}</strong></span>
          <button
            onClick={copyOrderId}
            className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-800 transition-colors"
            title="Copy Order ID"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Order Details & Summary Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6 mb-8">
        {/* Delivery info */}
        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl">
          <MapPin className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <h4 className="font-bold text-gray-900 mb-0.5">Delivering To:</h4>
            <p className="text-gray-700">{customer?.address}</p>
            <p className="text-gray-500 mt-0.5">Phone: {customer?.phone}</p>
            {customer?.notes && (
              <p className="text-gray-500 italic mt-0.5">Note: "{customer.notes}"</p>
            )}
          </div>
        </div>

        {/* Items list */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-600" />
            <span>Items Ordered ({items?.length || 0})</span>
          </h3>
          <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl p-3 bg-white">
            {items?.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                <div>
                  <span className="font-semibold text-gray-800 block">{item.name}</span>
                  <span className="text-gray-400 text-xs">{item.quantity} × {formatINR(item.unitPrice)} ({item.unit})</span>
                </div>
                <span className="font-bold text-gray-900">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Financial calculation */}
        <div className="space-y-2 pt-2 border-t border-gray-100 text-xs sm:text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          {orderData.discount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold bg-emerald-50 px-2 py-1 rounded-lg">
              <span className="flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" />
                <span>Coupon Savings ({orderData.couponCode || 'PROMO'})</span>
              </span>
              <span>- {formatINR(orderData.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
            <span>Total Paid</span>
            <span className="text-emerald-700">{formatINR(total)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500 pt-1">
            <span>Status</span>
            <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              {status || 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <button
          onClick={() => onTrackOrder(orderId)}
          className="w-full sm:flex-1 py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm"
        >
          <span>Track Live Delivery</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onNavigateHome}
          className="w-full sm:flex-1 py-3.5 px-5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-2xl transition-all text-sm"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderSuccess;
