import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm animate-pulse flex flex-col justify-between h-[310px]">
      <div>
        <div className="w-full h-36 bg-gray-200 rounded-xl mb-3"></div>
        <div className="h-3 w-16 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 w-full bg-gray-200 rounded mb-1"></div>
        <div className="h-4 w-3/4 bg-gray-200 rounded mb-2"></div>
        <div className="h-3 w-14 bg-gray-100 rounded"></div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-gray-50 mt-2">
        <div className="h-5 w-16 bg-gray-200 rounded"></div>
        <div className="h-9 w-20 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );
};

export const LoadingState = ({ message = 'Loading products...' }) => {
  return (
    <div className="w-full py-12 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-500 font-medium text-sm">{message}</p>
    </div>
  );
};

export default LoadingState;
