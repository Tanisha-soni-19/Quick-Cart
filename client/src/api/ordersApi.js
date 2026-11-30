import api from './apiClient.js';

export const createOrder = async (orderData) => {
  return await api.post('/orders', orderData);
};

export const validateCoupon = async (code, subtotal) => {
  return await api.post('/orders/validate-coupon', { code, subtotal });
};

export const getCoupons = async () => {
  return await api.get('/coupons');
};

export const getOrderById = async (id, phone = '') => {
  const query = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  return await api.get(`/orders/${id}${query}`);
};

export const getAllOrders = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'all') query.append('status', params.status);
  if (params.page) query.append('page', params.page);
  if (params.limit) query.append('limit', params.limit);

  const queryString = query.toString();
  const endpoint = queryString ? `/orders?${queryString}` : '/orders';
  return await api.get(endpoint);
};

export const updateOrderStatus = async (id, status) => {
  return await api.patch(`/orders/${id}/status`, { status });
};

export const adminLogin = async (username, password) => {
  return await api.post('/admin/login', { username, password });
};

export const getAdminStats = async () => {
  return await api.get('/admin/stats');
};
