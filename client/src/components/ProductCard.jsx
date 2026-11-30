import React, { useState } from 'react';
import { Plus, Minus, Zap, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';

export const ProductCard = ({ product, onProductClick }) => {
  const { getItemQuantity, addToCart, updateQuantity } = useCart();
  const [imageSrc, setImageSrc] = useState(product.imageUrl || FALLBACK_IMAGE);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [favorite, setFavorite] = useState(() => (JSON.parse(localStorage.getItem('quickcart_favorites') || '[]')).includes(product._id));
  const toggleFavorite = (e) => { e.stopPropagation(); const ids = JSON.parse(localStorage.getItem('quickcart_favorites') || '[]'); const next = ids.includes(product._id) ? ids.filter((id) => id !== product._id) : [...ids, product._id]; localStorage.setItem('quickcart_favorites', JSON.stringify(next)); setFavorite(!favorite); window.dispatchEvent(new Event('quickcart-favorites-change')); };


  const quantity = getItemQuantity(product._id);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const discountPercent =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : null;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!isOutOfStock) {
      addToCart(product, 1);
    }
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (quantity < product.stock) {
      updateQuantity(product._id, quantity + 1);
    }
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    updateQuantity(product._id, quantity - 1);
  };

  return (
    <div
      onClick={() => onProductClick && onProductClick(product)}
      className="group bg-white rounded-2xl p-3 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative h-full cursor-pointer"
    >
      {/* Top badges */}
      <div className="relative w-full mb-2.5">
        <div className="w-full h-36 sm:h-40 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center relative">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-100 animate-pulse"></div>
          )}
          <img
            src={imageSrc}
            alt={product.name}
            onError={() => setImageSrc(FALLBACK_IMAGE)}
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              isOutOfStock ? 'grayscale opacity-60' : ''
            }`}
            loading="lazy"
          />

          <button onClick={toggleFavorite} className={`absolute bottom-2 right-2 z-10 rounded-full p-2 shadow bg-white/95 ${favorite ? 'text-rose-600' : 'text-gray-500 hover:text-rose-500'}`} aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}><Heart className={`w-4 h-4 ${favorite ? 'fill-rose-500' : ''}`} /></button>

        {/* Blinkit-style delivery badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold text-gray-800 shadow-sm border border-gray-100">
            <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>8 MINS</span>
          </div>

          {/* Discount badge */}
          {discountPercent && discountPercent > 0 && (
            <div className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-sm">
              {discountPercent}% OFF
            </div>
          )}

          {/* Out of stock overlay badge */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-2">
              <span className="bg-white text-rose-700 text-xs font-bold px-2.5 py-1 rounded-md shadow-md">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Unit size */}
          <span className="inline-block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">
            {product.unit}
          </span>

          <span className="text-[10px] font-semibold text-emerald-700">{product.brand || 'Generic'}</span>
          {/* Name */}
          <h3
            className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Low stock alert */}
          {isLowStock && (
            <span className="inline-block text-[10px] font-medium text-amber-700 mt-1">
              Only {product.stock} left in stock
            </span>
          )}
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold text-gray-900">
              {formatINR(product.price)}
            </span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-[11px] text-gray-400 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          {/* Action button */}
          <div>
            {isOutOfStock ? (
              <button
                disabled
                className="px-4 py-1.5 text-xs font-semibold text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed"
              >
                ADD
              </button>
            ) : quantity === 0 ? (
              <button
                onClick={handleAdd}
                className="px-4 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-600 rounded-lg shadow-sm transition-all active:scale-95"
                aria-label={`Add ${product.name} to cart`}
              >
                ADD
              </button>
            ) : (
              <div className="flex items-center bg-emerald-600 text-white rounded-lg shadow-sm overflow-hidden">
                <button
                  onClick={handleDecrement}
                  className="px-2 py-1.5 hover:bg-emerald-700 transition-colors active:scale-90"
                  aria-label={`Decrease quantity of ${product.name}`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-bold min-w-[20px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrement}
                  disabled={quantity >= product.stock}
                  className={`px-2 py-1.5 hover:bg-emerald-700 transition-colors active:scale-90 ${
                    quantity >= product.stock ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  aria-label={`Increase quantity of ${product.name}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
