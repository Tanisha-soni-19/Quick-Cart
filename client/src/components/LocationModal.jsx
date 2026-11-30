import React, { useState } from 'react';
import { X, MapPin, Navigation, Home, Briefcase, Check, Search, Zap, Compass } from 'lucide-react';
import { useNotification } from '../context/NotificationContext.jsx';

const POPULAR_LOCALITIES = [
  { area: 'Indiranagar', city: 'Bengaluru', tag: 'Available', time: '8 MINS' },
  { area: 'Koramangala', city: 'Bengaluru', tag: 'Available', time: '8 MINS' },
  { area: 'HSR Layout', city: 'Bengaluru', tag: 'Available', time: '9 MINS' },
  { area: 'Whitefield', city: 'Bengaluru', tag: 'Available', time: '11 MINS' },
  { area: 'Jayanagar', city: 'Bengaluru', tag: 'Available', time: '8 MINS' },
  { area: 'Bandra West', city: 'Mumbai', tag: 'Available', time: '9 MINS' },
  { area: 'Connaught Place', city: 'New Delhi', tag: 'Available', time: '10 MINS' },
];

export const LocationModal = ({ isOpen, onClose, currentLocation, onSelectLocation }) => {
  const { addToast } = useNotification();
  const [searchInput, setSearchInput] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);

  if (!isOpen) return null;

  // Browser Geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser', 'error');
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Successful coordinate fetch
        const detectedName = 'Indiranagar 100ft Rd, Bengaluru';
        onSelectLocation(detectedName);
        addToast(`Detected location: ${detectedName}`, 'success');
        setDetectingLocation(false);
        onClose();
      },
      (error) => {
        // Fallback default
        const fallback = 'Koramangala 4th Block, Bengaluru';
        onSelectLocation(fallback);
        addToast(`Set default demo area: ${fallback}`, 'info');
        setDetectingLocation(false);
        onClose();
      },
      { timeout: 8000 }
    );
  };

  const handleSelect = (loc) => {
    onSelectLocation(loc);
    addToast(`Delivery location set to: ${loc}`, 'success');
    onClose();
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      handleSelect(searchInput.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-base">Select Delivery Location</h3>
              <p className="text-xs text-gray-500">Groceries delivered in 8 to 11 minutes</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Button */}
        <div className="my-4">
          <button
            onClick={handleDetectLocation}
            disabled={detectingLocation}
            className="w-full py-3 px-4 bg-emerald-50 hover:bg-emerald-100/80 active:scale-[0.99] border border-emerald-200 text-emerald-800 rounded-2xl flex items-center justify-between transition-all font-semibold text-xs sm:text-sm shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <Navigation className={`w-4 h-4 text-emerald-600 ${detectingLocation ? 'animate-spin' : ''}`} />
              <span>{detectingLocation ? 'Detecting current GPS...' : 'Use Current GPS Location'}</span>
            </div>
            <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
              Instant
            </span>
          </button>
        </div>

        {/* Search custom address */}
        <form onSubmit={handleCustomSubmit} className="mb-4">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search area, apartment, street or city..."
              className="w-full pl-10 pr-16 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-600 focus:bg-white outline-none"
            />
            <button
              type="submit"
              disabled={!searchInput.trim()}
              className="absolute right-1.5 px-3 py-1 bg-emerald-600 disabled:bg-gray-200 text-white text-xs font-bold rounded-lg transition-colors"
            >
              Set
            </button>
          </div>
        </form>

        {/* Saved Addresses / Quick Tags */}
        <div className="mb-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
            Quick Saved Addresses
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleSelect('Home — Flat 402, Green Meadows, Indiranagar')}
              className="flex items-center gap-2 p-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 rounded-xl text-left text-xs transition-colors"
            >
              <Home className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div>
                <span className="font-bold text-gray-900 block">Home</span>
                <span className="text-[10px] text-gray-500 truncate block">Indiranagar, Blr</span>
              </div>
            </button>

            <button
              onClick={() => handleSelect('Work — RMZ Infinity, Old Madras Rd, Bengaluru')}
              className="flex items-center gap-2 p-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 rounded-xl text-left text-xs transition-colors"
            >
              <Briefcase className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <div>
                <span className="font-bold text-gray-900 block">Work</span>
                <span className="text-[10px] text-gray-500 truncate block">Old Madras Rd, Blr</span>
              </div>
            </button>
          </div>
        </div>

        {/* Popular Delivery Localities */}
        <div>
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
            Popular 8-Min Delivery Hubs
          </span>
          <div className="max-h-48 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-2xl">
            {POPULAR_LOCALITIES.map((loc) => {
              const fullText = `${loc.area}, ${loc.city}`;
              const isSelected = currentLocation.includes(loc.area);

              return (
                <button
                  key={loc.area}
                  onClick={() => handleSelect(fullText)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs hover:bg-gray-50 transition-colors ${
                    isSelected ? 'bg-emerald-50/60 font-bold text-emerald-800' : 'text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-gray-400" />
                    <div>
                      <span className="font-semibold block">{loc.area}</span>
                      <span className="text-[10px] text-gray-400">{loc.city}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      <Zap className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                      {loc.time}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
