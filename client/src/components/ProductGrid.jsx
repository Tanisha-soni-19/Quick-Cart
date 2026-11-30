import React, { useState } from 'react';
import ProductCard from './ProductCard.jsx';
import ProductDetailModal from './ProductDetailModal.jsx';
import { ProductCardSkeleton } from './LoadingState.jsx';
import EmptyState from './EmptyState.jsx';
import { ArrowUpDown, ShoppingBag } from 'lucide-react';

export const ProductGrid = ({
  products = [],
  loading = false,
  sortBy = '',
  onSortChange,
  categoryName = 'All Products',
  onResetFilters,
}) => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <div className="w-full">
      {/* Grid header: Title, count, and sorting options */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 capitalize">
            {categoryName === 'all' ? 'All Essentials & Groceries' : categoryName}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            {loading ? 'Finding fresh items...' : `${products.length} products available`}
          </p>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500 font-medium">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="text-xs sm:text-sm font-semibold bg-white border border-gray-200 text-gray-700 py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-sm"
            aria-label="Sort products"
          >
            <option value="">Default (Featured)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 10 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No products found"
          description="We couldn't find items matching your current search or category filter."
          actionText="View All Products"
          onAction={onResetFilters}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onProductClick={setSelectedProduct}
            />
          ))}
        </div>
      )}

      {/* Product Quick-View Detailed Modal */}
      <ProductDetailModal
        key={selectedProduct?._id || 'product-modal'}
      product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};

export default ProductGrid;
