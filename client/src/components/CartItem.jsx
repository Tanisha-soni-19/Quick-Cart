import React, { useState } from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { formatINR } from '../utils/currency.js';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80';

export const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const { product, quantity } = item;
  const [imgSrc, setImgSrc] = useState(product.imageUrl || FALLBACK_IMAGE);

  const lineTotal = product.price * quantity;

  return (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-gray-100 last:border-b-0">
      {/* Thumbnail */}
      <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex-shrink-0 overflow-hidden">
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-xs sm:text-sm font-semibold text-gray-800 truncate" title={product.name}>
          {product.name}
        </h4>
        <span className="text-[11px] text-gray-400 block">{product.unit}</span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-xs font-bold text-gray-900">{formatINR(product.price)}</span>
          <span className="text-[10px] text-gray-400">× {quantity}</span>
          <span className="text-xs font-bold text-emerald-700 ml-auto sm:ml-2">
            = {formatINR(lineTotal)}
          </span>
        </div>
      </div>

      {/* Stepper & Remove */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="flex items-center bg-emerald-50 border border-emerald-600 rounded-lg overflow-hidden">
          <button
            onClick={() => onUpdateQuantity(product._id, quantity - 1)}
            className="p-1.5 text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors"
            aria-label={`Decrease quantity of ${product.name}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="px-2 text-xs font-bold text-emerald-900 min-w-[20px] text-center">
            {quantity}
          </span>
          <button
            onClick={() => onUpdateQuantity(product._id, quantity + 1)}
            disabled={quantity >= product.stock}
            className={`p-1.5 text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors ${
              quantity >= product.stock ? 'opacity-40 cursor-not-allowed' : ''
            }`}
            aria-label={`Increase quantity of ${product.name}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <button
          onClick={() => onRemove(product._id)}
          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          aria-label={`Remove ${product.name} from cart`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
