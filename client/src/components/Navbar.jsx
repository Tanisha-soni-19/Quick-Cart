import React from 'react';
import { ShoppingCart, MapPin, Zap, Shield, Search, PackageCheck, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';
import SearchBar from './SearchBar.jsx';

export const Navbar = ({
  searchTerm = '',
  onSearchChange,
  activePage = 'home',
  onNavigate,
  deliveryLocation = 'Bengaluru, Karnataka',
  onOpenLocationModal,
}) => {
  const { totalItemsCount, grandTotal, setIsCartOpen } = useCart();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 sm:gap-6 h-18 py-3">
          {/* Logo & Location */}
          <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 group text-left focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-200 group-hover:scale-105 transition-transform">
                <span className="font-extrabold text-xl tracking-tighter">⚡</span>
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-gray-900 group-hover:text-emerald-700 transition-colors">
                  Quick<span className="text-emerald-600">Cart</span>
                </span>
                <span className="hidden sm:block text-[10px] font-bold text-amber-500 uppercase tracking-widest">
                  India's 8-Min App
                </span>
              </div>
            </button>

            {/* Interactive Delivery Location Selector */}
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="hidden lg:flex items-center gap-2 pl-4 border-l border-gray-200 text-left hover:bg-gray-50/80 p-1.5 rounded-xl transition-colors cursor-pointer group"
              title="Change Delivery Location"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs font-bold text-gray-900 group-hover:text-emerald-700">
                  <span>Delivery in 8 minutes</span>
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <ChevronDown className="w-3 h-3 text-gray-400 group-hover:text-emerald-700" />
                </div>
                <div className="text-[11px] text-gray-500 truncate max-w-[150px]">
                  {deliveryLocation}
                </div>
              </div>
            </button>
          </div>

          {/* SearchBar (Desktop / Tablet) */}
          <div className="flex-1 max-w-lg hidden md:block">
            <SearchBar value={searchTerm} onChange={onSearchChange} />
          </div>

          {/* Right Actions: Track Order, Admin, Cart */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Demo Track Order button */}
            <button
              onClick={() => onNavigate('track')}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                activePage === 'track'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-600 hover:text-emerald-700 hover:bg-gray-50'
              }`}
              title="Track existing order"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Track Order</span>
            </button>

            {/* Admin Dashboard button */}
            <button
              onClick={() => onNavigate('admin')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                activePage === 'admin'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
              title="Admin Portal"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-md shadow-emerald-200 transition-all font-bold text-xs sm:text-sm"
              aria-label={`Open shopping cart with ${totalItemsCount} items`}
            >
              <div className="relative">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-gray-900 text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    {totalItemsCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="text-[10px] text-emerald-100 font-medium">
                  {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                </span>
                <span className="text-xs font-bold">{formatINR(grandTotal)}</span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile SearchBar & Location Pill */}
        <div className="pb-3 md:hidden space-y-2">
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="flex items-center justify-between w-full px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-xl text-left"
          >
            <div className="flex items-center gap-1.5 text-xs text-gray-700 font-semibold truncate">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span className="truncate">{deliveryLocation}</span>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex-shrink-0">
              8 mins ⚡
            </span>
          </button>
          <SearchBar value={searchTerm} onChange={onSearchChange} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
