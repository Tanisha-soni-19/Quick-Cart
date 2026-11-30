import React, { useState, useEffect, useCallback } from 'react';
import CategoryNav from '../components/CategoryNav.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { getProducts, getCategories } from '../api/productsApi.js';
import { Zap, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export const Home = ({ searchTerm, onResetSearch }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minDiscount, setMinDiscount] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(() => JSON.parse(localStorage.getItem('quickcart_favorites') || '[]'));
  useEffect(() => { const sync = () => setFavoriteIds(JSON.parse(localStorage.getItem('quickcart_favorites') || '[]')); window.addEventListener('quickcart-favorites-change', sync); return () => window.removeEventListener('quickcart-favorites-change', sync); }, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch categories once
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await getCategories();
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products on filter / search / sort change
  const fetchProductsList = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getProducts({
        category: selectedCategory,
        search: searchTerm,
        sort: sortBy, brand: brandFilter, minPrice, maxPrice, minDiscount,
      });

      if (res.success && Array.isArray(res.data)) {
        setProducts(res.data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error('Failed to load products', err);
      setError(err.message || 'Unable to load products from server.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchTerm, sortBy, brandFilter, minPrice, maxPrice, minDiscount]);

  useEffect(() => {
    fetchProductsList();
  }, [fetchProductsList]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSortBy(''); setBrandFilter(''); setMinPrice(''); setMaxPrice(''); setMinDiscount(''); setShowFavorites(false);
    if (onResetSearch) onResetSearch();
  };

  return (
    <div className="min-h-screen">
      {/* Category Horizontal Navigation */}
      <CategoryNav
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Quick commerce Hero Banner (Only on default view) */}
        {!searchTerm && selectedCategory === 'all' && (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 text-white p-6 sm:p-8 mb-8 shadow-lg">
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Superfast Demo Grocery Store</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2">
                Groceries delivered in <span className="text-amber-300 underline decoration-amber-400">8 minutes</span>.
              </h1>
              <p className="text-emerald-100 text-xs sm:text-sm mb-4 leading-relaxed">
                Farm fresh fruits, crisp vegetables, chilled milk, fresh bread, and instant snacks
                brought straight to your doorstep.
              </p>
              <div className="flex flex-wrap gap-4 text-xs font-medium text-emerald-100">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-300" />
                  <span>Instant Dispatch</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>Quality Guarantee</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>Free Delivery on ₹500+</span>
                </div>
              </div>
            </div>
            {/* Visual background decoration */}
            <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
            <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden md:block text-8xl opacity-20 select-none">
              🛒
            </div>
          </div>
        )}

        {/* Search Results Alert */}
        {searchTerm && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-2xl flex items-center justify-between">
            <div className="text-xs sm:text-sm">
              Showing results for <span className="font-bold">"{searchTerm}"</span>
            </div>
            <button
              onClick={onResetSearch}
              className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold underline"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Store filters */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-5 flex flex-wrap gap-3 items-end shadow-sm">
          <label className="text-xs font-semibold text-gray-600 flex flex-col gap-1">Brand search<input value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} placeholder="e.g. Amul, Tata" className="px-3 py-2 rounded-lg border border-gray-200 text-sm w-40" /></label>
          <label className="text-xs font-semibold text-gray-600 flex flex-col gap-1">Min price (₹)<input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" className="px-3 py-2 rounded-lg border border-gray-200 text-sm w-28" /></label>
          <label className="text-xs font-semibold text-gray-600 flex flex-col gap-1">Max price (₹)<input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" className="px-3 py-2 rounded-lg border border-gray-200 text-sm w-28" /></label>
          <label className="text-xs font-semibold text-gray-600 flex flex-col gap-1">Minimum discount<input type="number" min="0" max="100" value={minDiscount} onChange={(e) => setMinDiscount(e.target.value)} placeholder="0%" className="px-3 py-2 rounded-lg border border-gray-200 text-sm w-28" /></label>
          <button onClick={() => setShowFavorites(!showFavorites)} className={`px-4 py-2 rounded-lg text-sm font-bold ${showFavorites ? 'bg-rose-100 text-rose-700' : 'bg-gray-100 text-gray-700'}`}>♥ {showFavorites ? 'Showing Favorites' : 'Favorites'}</button>
        </div>
        {showFavorites && <div className="text-sm text-rose-700 font-medium mb-3">Your saved products are filtered below.</div>}

        {/* Favorite-informed recommendation shelf */}
        {!showFavorites && favoriteIds.length > 0 && products.length > 0 && (() => {
          const favoriteProducts = products.filter((p) => favoriteIds.includes(p._id));
          const favoriteCategories = new Set(favoriteProducts.map((p) => p.category));
          const recommendations = products.filter((p) => !favoriteIds.includes(p._id) && favoriteCategories.has(p.category)).slice(0, 5);
          return recommendations.length ? <section className="mb-6"><h2 className="font-extrabold text-lg mb-3">Picked for you ❤️</h2><div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">{recommendations.map((p) => <ProductCard key={`rec-${p._id}`} product={p} />)}</div><p className="text-[11px] text-gray-500 mt-2">Based on categories of products you saved. Recommendations are demo logic.</p></section> : null;
        })()}

        {/* Main Content Area */}
        {error ? (
          <ErrorState message={error} onRetry={fetchProductsList} />
        ) : (
          <ProductGrid
            products={showFavorites ? products.filter((p) => favoriteIds.includes(p._id)) : products}
            loading={loading}
            sortBy={sortBy}
            onSortChange={setSortBy}
            categoryName={selectedCategory}
            onResetFilters={handleResetFilters}
          />
        )}
      </div>
    </div>
  );
};

export default Home;
