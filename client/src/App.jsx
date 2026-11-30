import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import LocationModal from './components/LocationModal.jsx';
import Home from './pages/Home.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import OrderTracking from './pages/OrderTracking.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';

function QuickCartApp() {
  const [currentPage, setCurrentPage] = useState('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [trackingOrderId, setTrackingOrderId] = useState('');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState(() => {
    return localStorage.getItem('quickcart_delivery_location') || 'Indiranagar, Bengaluru';
  });

  const handleSelectLocation = (newLoc) => {
    setDeliveryLocation(newLoc);
    localStorage.setItem('quickcart_delivery_location', newLoc);
  };

  // Handle browser back/forward buttons & URL synchronization
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === '/cart') {
        setCurrentPage('cart');
      } else if (path === '/checkout') {
        setCurrentPage('checkout');
      } else if (path.startsWith('/order-success/')) {
        const id = path.replace('/order-success/', '');
        setTrackingOrderId(id);
        setCurrentPage('success');
      } else if (path.startsWith('/track') || path.startsWith('/orders/')) {
        const id = path.replace('/orders/', '').replace('/track/', '').replace('/track', '');
        if (id) setTrackingOrderId(id);
        setCurrentPage('track');
      } else if (path === '/admin') {
        setCurrentPage('admin');
      } else {
        setCurrentPage('home');
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateTo = (page, data = null) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let newUrl = '/';
    if (page === 'cart') newUrl = '/cart';
    else if (page === 'checkout') newUrl = '/checkout';
    else if (page === 'success' && data?.orderId) newUrl = `/order-success/${data.orderId}`;
    else if (page === 'track') newUrl = data ? `/orders/${data}` : '/track';
    else if (page === 'admin') newUrl = '/admin';

    window.history.pushState({}, '', newUrl);
  };

  const handleOrderPlaced = (orderData) => {
    setPlacedOrder(orderData);
    navigateTo('success', orderData);
  };

  const handleTrackOrder = (orderId) => {
    setTrackingOrderId(orderId);
    navigateTo('track', orderId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fb] text-gray-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Navigation Bar */}
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        activePage={currentPage}
        onNavigate={navigateTo}
        deliveryLocation={deliveryLocation}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />

      {/* Main Pages Content */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <Home
            searchTerm={searchTerm}
            onResetSearch={() => setSearchTerm('')}
          />
        )}

        {currentPage === 'cart' && (
          <Cart
            onNavigateHome={() => navigateTo('home')}
            onNavigateCheckout={() => navigateTo('checkout')}
          />
        )}

        {currentPage === 'checkout' && (
          <Checkout
            onNavigateHome={() => navigateTo('home')}
            onOrderPlaced={handleOrderPlaced}
          />
        )}

        {currentPage === 'success' && (
          <OrderSuccess
            orderData={placedOrder}
            onNavigateHome={() => navigateTo('home')}
            onTrackOrder={handleTrackOrder}
          />
        )}

        {currentPage === 'track' && (
          <OrderTracking
            initialOrderId={trackingOrderId}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {currentPage === 'admin' && (
          <AdminDashboard
            onNavigateHome={() => navigateTo('home')}
          />
        )}
      </main>

      {/* Slide-out Cart Drawer for quick shopping */}
      <CartDrawer
        onNavigateCheckout={() => navigateTo('checkout')}
        onNavigateCart={() => navigateTo('cart')}
      />

      {/* Interactive Location Picker Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={deliveryLocation}
        onSelectLocation={handleSelectLocation}
      />

      {/* Site Footer */}
      <Footer
        onNavigate={navigateTo}
        onSelectCategory={() => {}}
      />
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <CartProvider>
        <QuickCartApp />
      </CartProvider>
    </NotificationProvider>
  );
}
