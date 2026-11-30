import React from 'react';
import { formatINR } from '../utils/currency.js';
import { Truck, ShieldCheck } from 'lucide-react';

export const PriceSummary = ({
  subtotal = 0,
  deliveryFee = 0,
  discountAmount = 0,
  appliedCoupon = null,
  grandTotal = 0,
  freeDeliveryThreshold = 500,
  amountNeededForFreeDelivery = 0,
  totalItemsCount = 0,
}) => {
  const isFreeDelivery = deliveryFee === 0 && subtotal > 0;
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm space-y-4">
      {/* Free Delivery Bar */}
      {subtotal > 0 && (
        <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-900 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              {isFreeDelivery
                ? 'Yay! You unlocked FREE delivery'
                : `Add ${formatINR(amountNeededForFreeDelivery)} more for FREE delivery`}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-emerald-200/60 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Bill Details */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
          Bill Details
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Items Subtotal ({totalItemsCount} items)</span>
            <span className="font-medium text-gray-900">{formatINR(subtotal)}</span>
          </div>

          {/* Coupon Discount Row */}
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold bg-emerald-50/70 p-1.5 rounded-lg">
              <span className="flex items-center gap-1 text-xs">
                <span>Coupon ({appliedCoupon?.code || 'DISCOUNT'})</span>
              </span>
              <span>- {formatINR(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-gray-600">
            <span className="flex items-center gap-1">
              Delivery Partner Fee
              {isFreeDelivery && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                  FREE
                </span>
              )}
            </span>
            <span className="font-medium">
              {isFreeDelivery ? (
                <span className="text-emerald-700 font-semibold">
                  <span className="line-through text-gray-400 text-xs mr-1">₹15</span>
                  ₹0
                </span>
              ) : (
                formatINR(deliveryFee)
              )}
            </span>
          </div>

          <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-base font-bold text-gray-900">
            <span>Grand Total</span>
            <span className="text-lg text-emerald-700">{formatINR(grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-gray-400 pt-2 border-t border-gray-50">
        <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span>Safe and contactless demo quick delivery.</span>
      </div>
    </div>
  );
};

export default PriceSummary;
