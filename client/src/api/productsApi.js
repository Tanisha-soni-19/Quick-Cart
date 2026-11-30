import api from './apiClient.js';

export const getProducts = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'all') query.append('category', params.category);
  if (params.search) query.append('search', params.search);
  if (params.sort) query.append('sort', params.sort);
  if (params.brand) query.append('brand', params.brand);
  if (params.minPrice !== '' && params.minPrice != null) query.append('minPrice', params.minPrice);
  if (params.maxPrice !== '' && params.maxPrice != null) query.append('maxPrice', params.maxPrice);
  if (params.minDiscount) query.append('minDiscount', params.minDiscount);
  if (params.page) query.append('page', params.page);
  if (params.limit) query.append('limit', params.limit);
  if (params.includeInactive) query.append('includeInactive', params.includeInactive);

  const queryString = query.toString();
  const endpoint = queryString ? `/products?${queryString}` : '/products';
  return await api.get(endpoint);
};

export const getProductById = async (id) => {
  return await api.get(`/products/${id}`);
};

export const submitReview = async (id, review) => api.post(`/products/${id}/reviews`, review);

export const getCategories = async () => {
  return await api.get('/categories');
};

export const createProduct = async (productData) => {
  return await api.post('/products', productData);
};

export const updateProduct = async (id, productData) => {
  return await api.put(`/products/${id}`, productData);
};

export const deleteProduct = async (id, permanent = true) => {
  return await api.delete(`/products/${id}?permanent=${permanent}`);
};
