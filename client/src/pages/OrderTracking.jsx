import React, { useState, useEffect } from 'react';
import { Search, PackageCheck, CheckCircle2, Clock, MapPin, Truck, AlertCircle, ArrowLeft } from 'lucide-react';
import { getOrderById } from '../api/ordersApi.js';
import { formatINR } from '../utils/currency.js';
import LiveScooterMap from '../components/LiveScooterMap.jsx';

const STATUS_STEPS = [
  { key: 'Pending', label: 'Order Placed', desc: 'Received by store' },
  { key: 'Confirmed', label: 'Order Confirmed', desc: 'Items accepted' },
  { key: 'Packed', label: 'Bag Packed', desc: 'Sealed & bagged' },
  { key: 'Out for Delivery', label: 'Out for Delivery', desc: 'Rider on the way' },
  { key: 'Delivered', label: 'Delivered', desc: 'Delivered at doorstep' },
];

export const OrderTracking = ({ initialOrderId = '', onNavigateHome }) => {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrder = async (idToFetch, phoneToVerify = '') => {
    if (!idToFetch || !idToFetch.trim()) {
      setError('Please provide a valid Order ID');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await getOrderById(idToFetch.trim(), phoneToVerify);
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        setError(res.message || 'Order not found');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch order details. Please verify your Order ID.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setOrderId(initialOrderId);
      fetchOrder(initialOrderId);
    }
  }, [initialOrderId]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrder(orderId, phone);
  };


  // Auto-refresh order status every 5 seconds for near-real-time demo tracking.
  useEffect(() => {
    if (!order?._id) return;
    const timer = setInterval(async () => {
      try { const res = await getOrderById(order._id, phone); if (res.success && res.data) setOrder(res.data); } catch { /* keep last known status during transient errors */ }
    }, 5000);
    return () => clearInterval(timer);
  }, [order?._id, phone]);

  // Determine current step index
  const currentStepIndex = order
    ? order.status === 'Cancelled'
      ? -1
      : STATUS_STEPS.findIndex((s) => s.key === order.status)
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button */}
      <button
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500 hover:text-emerald-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Store</span>
      </button>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Track Your Order</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Enter your Order ID to see real-time preparation and delivery progress
        </p>
      </div>

      {/* Search Bar for Order Lookup */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Order ID (MongoDB ObjectId)
            </label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. 6adf70c419be650de3ea2808"
              className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Phone (Optional verify)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-sm flex items-center gap-1.5 transition-all flex-shrink-0"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Track</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Order Progress & Details */}
      {order && (
        <div className="space-y-6">
          {/* Live Interactive Scooter Tracking Map */}
          {order.status !== 'Cancelled' && (
            <LiveScooterMap
              orderStatus={order.status}
              customerAddress={order.customer?.address}
            />
          )}

          {/* Tracking Stepper Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-100 gap-2 mb-6">
              <div>
                <span className="text-xs text-gray-400 font-mono block">Order ID: {order._id}</span>
                <span className="text-xs text-gray-500">
                  Placed on {new Date(order.createdAt).toLocaleString()}
                </span>
              </div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                  order.status === 'Delivered'
                    ? 'bg-emerald-100 text-emerald-800'
                    : order.status === 'Cancelled'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {order.status}
              </span>
            </div>

            {order.status === 'Cancelled' ? (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-center text-sm font-semibold">
                This order has been cancelled.
              </div>
            ) : (
              <div className="relative">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {STATUS_STEPS.map((step, idx) => {
                    const isDone = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div key={step.key} className="flex md:flex-col items-center md:text-center gap-3 md:gap-2">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                            isDone
                              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200 ring-4 ring-emerald-50'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                        </div>
                        <div className="text-left md:text-center">
                          <h4 className={`text-xs font-bold ${isCurrent ? 'text-emerald-700 font-extrabold' : 'text-gray-800'}`}>
                            {step.label}
                          </h4>
                          <span className="text-[10px] text-gray-400 block">{step.desc}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Delivery & Items details */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Delivery Details</h3>
            <div className="p-4 bg-gray-50 rounded-2xl text-xs sm:text-sm space-y-1">
              <p><strong>Customer:</strong> {order.customer?.name} ({order.customer?.phone})</p>
              <p><strong>Address:</strong> {order.customer?.address}</p>
              {order.customer?.notes && <p><strong>Notes:</strong> {order.customer?.notes}</p>}
            </div>

            <h3 className="text-sm font-bold text-gray-900 pt-2">Ordered Items</h3>
            <div className="divide-y divide-gray-100 text-xs sm:text-sm">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between">
                  <span>
                    {item.name} ({item.unit}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-gray-900">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-between font-bold text-sm sm:text-base text-gray-900">
              <span>Grand Total</span>
              <span className="text-emerald-700">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
