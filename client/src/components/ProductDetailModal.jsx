import React, { useState } from 'react';
import { X, Zap, Star, ShieldCheck, Clock, Check, Plus, Minus, Info, Sparkles, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';
import { submitReview } from '../api/productsApi.js';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';

export const ProductDetailModal = ({ product, isOpen, onClose }) => {
  if (!isOpen || !product) return null;

  const { getItemQuantity, addToCart, updateQuantity } = useCart();
  const quantity = getItemQuantity(product._id);
  const [imageSrc, setImageSrc] = useState(product.imageUrl || FALLBACK_IMAGE);
  const [isWishlisted, setIsWishlisted] = useState(() => (JSON.parse(localStorage.getItem('quickcart_favorites') || '[]')).includes(product._id));
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewText, setReviewText] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviews, setReviews] = useState(product.reviews || []);
  const saveFavorite = () => { const ids = JSON.parse(localStorage.getItem('quickcart_favorites') || '[]'); const next = ids.includes(product._id) ? ids.filter((id) => id !== product._id) : [...ids, product._id]; localStorage.setItem('quickcart_favorites', JSON.stringify(next)); setIsWishlisted(next.includes(product._id)); window.dispatchEvent(new Event('quickcart-favorites-change')); };
  const sendReview = async (e) => { e.preventDefault(); try { const res = await submitReview(product._id, { reviewerName: reviewName || 'Customer', rating: Number(reviewRating), comment: reviewText }); if (res.success) { setReviews(res.data.reviews || []); setReviewMessage('Thank you! Your review was submitted.'); setReviewText(''); } } catch (err) { setReviewMessage(err.message || 'Could not submit review.'); } };


  const isOutOfStock = product.stock <= 0;
  const discountPercent =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : null;

  // Nutritional facts fallback
  const nutrition = product.nutrition || {
    calories: '95 kcal',
    protein: '3.2 g',
    carbs: '16.5 g',
    fat: '1.8 g',
  };

  const handleAdd = () => {
    if (!isOutOfStock) {
      addToCart(product, 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors z-20"
          aria-label="Close product details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Left Column: Product Image & Badges */}
          <div>
            <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden flex items-center justify-center">
              <img
                src={imageSrc}
                alt={product.name}
                onError={() => setImageSrc(FALLBACK_IMAGE)}
                className="w-full h-full object-cover"
              />

              {/* Delivery badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-gray-900 shadow-sm border border-gray-100">
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>8 MINS</span>
              </div>

              {/* Discount Tag */}
              {discountPercent && discountPercent > 0 && (
                <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-lg shadow-sm">
                  {discountPercent}% OFF
                </div>
              )}

              {/* Wishlist Heart */}
              <button
                onClick={saveFavorite}
                className={`absolute bottom-3 right-3 p-2 rounded-full backdrop-blur-sm shadow-md transition-all ${
                  isWishlisted ? 'bg-rose-50 text-rose-600' : 'bg-white/80 text-gray-500 hover:text-rose-500'
                }`}
                title="Save to favorites"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            {/* Quick Guarantees */}
            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className="bg-emerald-50/60 p-2 rounded-xl text-[10px] font-semibold text-emerald-800">
                <span>🌱 100% Fresh</span>
              </div>
              <div className="bg-blue-50/60 p-2 rounded-xl text-[10px] font-semibold text-blue-800">
                <span>⚡ 8-Min Fast</span>
              </div>
              <div className="bg-amber-50/60 p-2 rounded-xl text-[10px] font-semibold text-amber-800">
                <span>🔄 Easy Returns</span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {product.category}
                </span>
                <div className="flex items-center gap-1 text-xs font-bold text-gray-700">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>{product.rating || 4.8}</span>
                  <span className="text-gray-400 font-normal">({product.reviewCount || 128})</span>
                </div>
              </div>

              <div className="text-xs text-gray-500 font-semibold mb-1">Brand: {product.brand || 'Generic'}</div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-snug">
                {product.name}
              </h2>
              <span className="text-xs font-bold text-gray-400 block mt-0.5">
                Unit: {product.unit}
              </span>

              {/* Price & Savings */}
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-2xl font-extrabold text-gray-900">
                  {formatINR(product.price)}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <>
                    <span className="text-sm text-gray-400 line-through">
                      {formatINR(product.mrp)}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      Save {formatINR(product.mrp - product.price)}
                    </span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-xs text-gray-600 mt-3 leading-relaxed">
                {product.description ||
                  'Sourced freshly with strict quality control. Handpicked to ensure maximum freshness and taste.'}
              </p>

              {/* Shelf life & Storage */}
              <div className="mt-4 pt-3 border-t border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span className="font-semibold text-gray-500">Shelf Life:</span>
                  <span className="font-medium text-gray-900">{product.shelfLife || '3 to 5 days'}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="font-semibold text-gray-500">Storage:</span>
                  <span className="font-medium text-gray-900">
                    {product.storageInstructions || 'Store in a cool & dry place'}
                  </span>
                </div>
              </div>

              {/* Product reviews */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <h4 className="font-bold text-sm mb-2">Customer Reviews ({reviews.length})</h4>
                {reviews.slice(-3).reverse().map((r, idx) => (
                  <div key={idx} className="border-b border-gray-100 py-2 text-xs">
                    <div className="flex justify-between">
                      <strong>{r.reviewerName || 'Customer'}</strong>
                      <span className="text-amber-500">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
                    </div>
                    <p className="text-gray-600 mt-1">{r.comment}</p>
                  </div>
                ))}
                <form onSubmit={sendReview} className="mt-3 space-y-2">
                  <input value={reviewName} onChange={(e) => setReviewName(e.target.value)} placeholder="Your name (optional)" className="w-full border rounded-lg px-3 py-2 text-xs" />
                  <select value={reviewRating} onChange={(e) => setReviewRating(e.target.value)} className="border rounded-lg px-2 py-2 text-xs">
                    <option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option>
                  </select>
                  <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} maxLength={1000} placeholder="Write your review..." className="w-full border rounded-lg p-2 text-xs min-h-16" />
                  <button className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold">Submit Review</button>
                  {reviewMessage && <p className="text-xs text-emerald-700">{reviewMessage}</p>}
                </form>
                <p className="text-[10px] text-amber-700 mt-2">Demo reviews are not purchase-verified.</p>
              </div>

              {/* Nutritional Information Table */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Nutritional Values (Approx. per 100g)</span>
                </h4>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-gray-50 p-2 rounded-xl">
                    <span className="text-[10px] text-gray-400 block">Energy</span>
                    <span className="text-xs font-bold text-gray-800">{nutrition.calories}</span>
                  </div>
                  <div className="bg-gray-50 p-2 rounded-xl">
                    <span className="text-[10px] text-gray-400 block">Protein</span>
                    <span className="text-xs font-bold text-gray-800">{nutrition.protein}</span>
                  </div>
                  <div className="bg-gray-50 p-2 rounded-xl">
                    <span className="text-[10px] text-gray-400 block">Carbs</span>
                    <span className="text-xs font-bold text-gray-800">{nutrition.carbs}</span>
                  </div>
                  <div className="bg-gray-50 p-2 rounded-xl">
                    <span className="text-[10px] text-gray-400 block">Fat</span>
                    <span className="text-xs font-bold text-gray-800">{nutrition.fat}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Add to Cart CTA */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] text-gray-400 block">Current Stock</span>
                <span className={`text-xs font-bold ${product.stock <= 5 ? 'text-amber-600' : 'text-emerald-700'}`}>
                  {product.stock > 0 ? `${product.stock} units available` : 'Out of stock'}
                </span>
              </div>

              {isOutOfStock ? (
                <button
                  disabled
                  className="px-6 py-3 bg-gray-100 text-gray-400 font-bold text-sm rounded-xl cursor-not-allowed"
                >
                  Out of Stock
                </button>
              ) : quantity === 0 ? (
                <button
                  onClick={handleAdd}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95"
                >
                  ADD TO CART
                </button>
              ) : (
                <div className="flex items-center bg-emerald-600 text-white rounded-xl shadow-md overflow-hidden">
                  <button
                    onClick={() => updateQuantity(product._id, quantity - 1)}
                    className="p-3 hover:bg-emerald-700 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold min-w-[32px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(product._id, quantity + 1)}
                    disabled={quantity >= product.stock}
                    className="p-3 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
