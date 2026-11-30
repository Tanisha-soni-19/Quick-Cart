import React from 'react';
import { Zap, ShieldCheck, HeartHandshake, RotateCcw } from 'lucide-react';

export const Footer = ({ onNavigate, onSelectCategory }) => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16 text-gray-600">
      {/* Features strip */}
      <div className="border-b border-gray-100 bg-gray-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-emerald-600 fill-emerald-600" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">8-Minute Delivery</h4>
                <p className="text-[11px] text-gray-500">Superfast simulated quick-commerce delivery</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">100% Quality Fresh</h4>
                <p className="text-[11px] text-gray-500">Carefully sourced groceries & daily essentials</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">Easy Returns</h4>
                <p className="text-[11px] text-gray-500">No-questions-asked refund policy for items</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">Demo Project</h4>
                <p className="text-[11px] text-gray-500">Built to academic fullstack specifications</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold text-sm">
                ⚡
              </div>
              <span className="font-extrabold text-lg text-gray-900">
                Quick<span className="text-emerald-600">Cart</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              QuickCart is a learning and demo grocery delivery application inspired by modern quick commerce.
              Prices and items are presented for demonstration purposes.
            </p>
            <div className="inline-block bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 text-[11px] text-amber-800 font-medium">
              Demo Project — Not official Blinkit service
            </div>
          </div>

          <div>
            <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Popular Categories</h5>
            <ul className="space-y-2 text-xs">
              {['Fruits & Vegetables', 'Dairy & Eggs', 'Snacks & Munchies', 'Cold Drinks & Juices', 'Atta, Rice & Dal'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(cat);
                      if (onNavigate) onNavigate('home');
                    }}
                    className="hover:text-emerald-700 transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Useful Links</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-emerald-700 transition-colors">
                  Product Catalogue
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('track')} className="hover:text-emerald-700 transition-colors">
                  Track Demo Order
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-emerald-700 transition-colors">
                  Administrator Portal
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Tech Stack</h5>
            <p className="text-xs text-gray-500 mb-2">
              Full-stack MERN application (MongoDB, Express, React, Node.js) with Tailwind CSS.
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['React 18', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Tailwind CSS'].map((tech) => (
                <span key={tech} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-2">
          <p>© 2026 QuickCart. Academic Full-Stack Web Application.</p>
          <p>Currency: INR (₹) • Server-validated pricing & stock</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
