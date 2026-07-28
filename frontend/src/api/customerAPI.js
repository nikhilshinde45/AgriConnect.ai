import API from './axios';

// Cart
export const addToCart = (data) => API.post('/customer/cart', data);
export const getCart = () => API.get('/customer/cart');
export const clearCart = () => API.delete('/customer/cart');

// Products
export const searchProducts = (query) => API.get(`/customer/search?query=${query}`);
export const deleteExpiredProducts = () => API.delete('/customer/expired-products');

// Location
export const updateLocation = (data) => API.put('/customer/location', data);
export const getLocation = () => API.get('/customer/location');

// Orders
export const calculateDelivery = (data) => API.post('/customer/order/calculate-delivery', data);
export const saveOrder = (data) => API.post('/customer/order', data);
export const getLatestOrder = () => API.get('/customer/order/latest');
export const getAllOrders = () => API.get('/customer/orders');
export const updatePaymentStatus = (orderId, data) =>
  API.put(`/customer/order/payment/${orderId}`, data);
export const getOrderReceipt = (orderId) =>
  API.get(`/customer/order/${orderId}/receipt`);
