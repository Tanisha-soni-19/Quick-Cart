import React from 'react';

const categoryEmojiMap = {
  All: '🛒',
  'Fruits & Vegetables': '🍎',
  'Dairy & Eggs': '🥛',
  'Bakery': '🍞',
  'Snacks & Munchies': '🍿',
  'Cold Drinks & Juices': '🥤',
  'Tea, Coffee & More': '☕',
  'Atta, Rice & Dal': '🌾',
};

export const CategoryNav = ({ categories = [], selectedCategory = 'all', onSelectCategory }) => {
  const allCategories = ['All', ...categories.filter((c) => c.toLowerCase() !== 'all')];

  return (
    <div className="w-full bg-white border-b border-gray-100 shadow-sm sticky top-[73px] z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar scroll-smooth">
          {allCategories.map((cat) => {
            const isSelected =
              (cat.toLowerCase() === 'all' && (selectedCategory === 'all' || !selectedCategory)) ||
              selectedCategory.toLowerCase() === cat.toLowerCase();

            const emoji = categoryEmojiMap[cat] || '📦';

            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat.toLowerCase() === 'all' ? 'all' : cat)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600 ring-offset-1'
                    : 'bg-gray-100 hover:bg-gray-200/80 text-gray-700'
                }`}
                aria-pressed={isSelected}
              >
                <span>{emoji}</span>
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryNav;
