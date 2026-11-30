import React, { useState, useEffect } from 'react';
import { Phone, ShieldCheck, MapPin, Store, Navigation, Sparkles, CheckCircle2 } from 'lucide-react';

export const LiveScooterMap = ({ orderStatus = 'Out for Delivery', customerAddress = '' }) => {
  // progress: 0 (Store) to 100 (Customer Home)
  const [progress, setProgress] = useState(() => {
    if (orderStatus === 'Pending') return 10;
    if (orderStatus === 'Confirmed') return 25;
    if (orderStatus === 'Packed') return 45;
    if (orderStatus === 'Out for Delivery') return 70;
    if (orderStatus === 'Delivered') return 100;
    return 30;
  });

  const [etaMinutes, setEtaMinutes] = useState(6);

  // Smooth live scooter movement animation when order is active
  useEffect(() => {
    if (orderStatus === 'Delivered') {
      setProgress(100);
      setEtaMinutes(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95;
        const next = prev + 1.5;
        const remainingMinutes = Math.max(1, Math.round(8 * (1 - next / 100)));
        setEtaMinutes(remainingMinutes);
        return next;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [orderStatus]);

  // SVG curved path coordinates:
  // Start: (50, 150) -> C1: (150, 40) -> C2: (300, 200) -> End: (450, 80)
  // We can interpolate along a multi-segment road path
  const getScooterCoordinates = (pct) => {
    const t = Math.max(0, Math.min(100, pct)) / 100;
    // Cubic bezier interpolation
    const p0 = { x: 50, y: 150 };
    const p1 = { x: 160, y: 35 };
    const p2 = { x: 280, y: 220 };
    const p3 = { x: 440, y: 70 };

    const cx = 3 * (p1.x - p0.x);
    const bx = 3 * (p2.x - p1.x) - cx;
    const ax = p3.x - p0.x - cx - bx;

    const cy = 3 * (p1.y - p0.y);
    const by = 3 * (p2.y - p1.y) - cy;
    const ay = p3.y - p0.y - cy - by;

    const x = ax * Math.pow(t, 3) + bx * Math.pow(t, 2) + cx * t + p0.x;
    const y = ay * Math.pow(t, 3) + by * Math.pow(t, 2) + cy * t + p0.y;

    return { x, y };
  };

  const scooterPos = getScooterCoordinates(progress);

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-6">
      {/* Map Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Live Delivery Radar
            </span>
          </div>
          <h3 className="text-lg font-extrabold mt-0.5">
            {progress >= 100
              ? 'Delivered at your doorstep!'
              : `Arriving in approx ${etaMinutes} minutes`}
          </h3>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs">
          <Navigation className="w-3.5 h-3.5 text-amber-300" />
          <span>QuickCart Dark Store #14 ➔ You</span>
        </div>
      </div>

      {/* Interactive Map Visual */}
      <div className="relative w-full h-64 sm:h-72 bg-[#eef2e6] overflow-hidden select-none border-b border-gray-100">
        {/* Street Map Grid Background lines */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="streetGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#dbe4d0" strokeWidth="1.5" />
            </pattern>
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0c831f" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          <rect width="100%" height="100%" fill="url(#streetGrid)" />

          {/* City Landmark Parks / Blocks */}
          <rect x="70" y="30" width="80" height="50" rx="8" fill="#d7e8cb" opacity="0.8" />
          <text x="85" y="60" fill="#759363" fontSize="10" fontWeight="600">Green Park</text>

          <rect x="250" y="110" width="100" height="65" rx="8" fill="#d5e2e8" opacity="0.8" />
          <text x="265" y="145" fill="#698595" fontSize="10" fontWeight="600">Metro Tech Hub</text>

          {/* Base Road Track */}
          <path
            d="M 50 150 C 160 35, 280 220, 440 70"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Active Travelled Green Road Path */}
          <path
            d="M 50 150 C 160 35, 280 220, 440 70"
            fill="none"
            stroke="url(#routeGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="500"
            strokeDashoffset={500 - (500 * progress) / 100}
            className="transition-all duration-500"
          />

          {/* Start Point: QuickCart Dark Store */}
          <g transform="translate(50, 150)">
            <circle r="16" fill="#0c831f" />
            <circle r="22" fill="#0c831f" opacity="0.2" className="animate-pulse" />
          </g>

          {/* End Point: Customer House */}
          <g transform="translate(440, 70)">
            <circle r="16" fill="#ef4444" />
            <circle r="22" fill="#ef4444" opacity="0.2" className="animate-pulse" />
          </g>
        </svg>

        {/* Store Marker Label */}
        <div className="absolute left-6 top-[175px] bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-md border border-gray-100 flex items-center gap-1.5 text-[11px] font-bold text-gray-800">
          <Store className="w-3.5 h-3.5 text-emerald-700" />
          <span>QuickCart Hub</span>
        </div>

        {/* Customer Destination Label */}
        <div className="absolute right-4 top-[95px] bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-md border border-gray-100 flex items-center gap-1.5 text-[11px] font-bold text-gray-800 max-w-[150px] truncate">
          <MapPin className="w-3.5 h-3.5 text-rose-600" />
          <span>Delivery Address</span>
        </div>

        {/* Moving Scooter Marker */}
        <div
          className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out z-10"
          style={{ left: `${scooterPos.x}px`, top: `${scooterPos.y}px` }}
        >
          {/* Pulse radar around rider */}
          <div className="absolute -inset-2 bg-emerald-500 rounded-full animate-ping opacity-40"></div>
          <div className="relative w-11 h-11 bg-white rounded-full shadow-xl border-2 border-emerald-600 flex items-center justify-center text-xl">
            🛵
          </div>
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm">
            Rider Live
          </div>
        </div>

        {/* Progress percent badge */}
        <div className="absolute bottom-3 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-emerald-800 border border-emerald-100 shadow-sm">
          {Math.min(100, Math.round(progress))}% completed
        </div>
      </div>

      {/* Rider Info Card */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-2xl flex-shrink-0">
            👨‍✈️
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-gray-900">Ramesh Kumar</h4>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                4.9 ★
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Quick Delivery Partner • Hero Electric Scooter (KA-01-EQ-9812)
            </p>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 mt-0.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Vaccinated & Contactless Delivery Verified</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:+919876543210"
            onClick={(e) => {
              e.preventDefault();
              alert('Calling Ramesh Kumar (Delivery Partner)...');
            }}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Partner</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default LiveScooterMap;
