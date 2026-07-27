import API from './axios';

export const addProduct = (formData) =>
  API.post('/farmer/product', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getAllProducts = () => API.get('/farmer/products');
export const getMyProducts = () => API.get('/farmer/my-products');
export const deleteProduct = (productId) => API.delete(`/farmer/product/${productId}`);
export const editProduct = (productId, data) => API.put(`/farmer/product/${productId}`, data);
export const getFarmerOrders = () => API.get('/farmer/orders');

export const predictPrice = (data) => API.post('/prediction/predict-price', data);
export const predictDemand = (data) => API.post('/prediction/predict-demand', data);
