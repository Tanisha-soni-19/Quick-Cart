import React, { useState } from 'react';
import { Tag, Check, X, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

const AVAILABLE_PROMOS = [
  { code: 'QUICK50', label: 'Flat ₹50 OFF', min: 199 },
  { code: 'BLINK10', label: '10% OFF up to ₹100', min: 150 },
  { code: 'FREEDEL', label: 'FREE Delivery', min: 99 },
];

export const CouponSection = () => {
  const { appliedCoupon, applyCoupon, removeCoupon, subtotal, discountAmount } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async (codeToApply) => {
    const code = codeToApply || couponInput;
    if (!code.trim()) return;

    setLoading(true);
    const success = await applyCoupon(code);
    if (success) {
      setCouponInput('');
    }
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-3">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-900 uppercase tracking-wider">
        <Tag className="w-4 h-4 text-emerald-600" />
        <span>Coupons & Offers</span>
      </div>

      {appliedCoupon ? (
        <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-900 block font-mono">
                {appliedCoupon.code}
              </span>
              <span className="text-[11px] text-emerald-700">
                You saved {formatINR(discountAmount)} on this order!
              </span>
            </div>
          </div>
          <button
            onClick={removeCoupon}
            className="text-xs font-semibold text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition-colors"
          >
            Remove
          </button>
        </div>
      ) : (
        <>
          {/* Coupon Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-600 focus:bg-white outline-none"
            />
            <button
              onClick={() => handleApply(couponInput)}
              disabled={loading || !couponInput.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              {loading ? 'Applying...' : 'Apply'}
            </button>
          </div>

          {/* Quick Apply Chips */}
          <div className="pt-1">
            <span className="text-[10px] text-gray-400 font-semibold block mb-1.5">
              AVAILABLE OFFERS:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_PROMOS.map((promo) => {
                const isEligible = subtotal >= promo.min;
                return (
                  <button
                    key={promo.code}
                    onClick={() => handleApply(promo.code)}
                    disabled={!isEligible}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      isEligible
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:border-emerald-300 active:scale-95'
                        : 'border-gray-200 bg-gray-50 text-gray-400 opacity-70 cursor-not-allowed'
                    }`}
                    title={isEligible ? `Apply ${promo.code}` : `Requires min ₹${promo.min}`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{promo.code}</span>
                    <span className="font-normal text-gray-500">({promo.label})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CouponSection;
