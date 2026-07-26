import API from './axios';

export const createRazorpayOrder = (orderId) =>
  API.post('/payment/create-order', { orderId });
export const verifyPayment = (data) => API.post('/payment/verify', data);
export const getPaymentDetails = (orderId) => API.post('/payment/details', { orderId });
