import API from './axios';

// Auth
export const adminLogin = (data) => API.post('/admin/login', data);
export const getAdminProfile = () => API.get('/admin/profile');
export const logoutAdmin = () => API.post('/admin/logout');

// Verification
export const getUnverifiedFarmers = () => API.get('/admin/unverified-farmers');
export const getUnverifiedDelivery = () => API.get('/admin/unverified-delivery');
export const verifyFarmer = (userId) => API.put(`/admin/verify-farmer/${userId}`);
export const verifyDelivery = (userId) => API.put(`/admin/verify-delivery/${userId}`);

// Orders
export const getAdminOrders = () => API.get('/admin/orders');
export const getOrdersByCity = (city) => API.post('/admin/orders-by-city', { city });

// Delivery Boys
export const getAllDeliveryBoys = () => API.get('/admin/delivery-boys');
export const getDeliveryBoysByCity = (city) => API.post('/admin/delivery-boys-by-city', { city });
export const addDeliveryBoy = (data) => API.post('/admin/add-delivery-boy', data);

// Delivery Management
export const assignDeliveryBoy = (orderId) => API.post('/admin/assign-delivery', { orderId });
export const getAssignedDeliveries = (deliveryBoyId) =>
  API.get(`/admin/assigned-deliveries/${deliveryBoyId}`);
export const getAssignedDeliveriesByCity = (city) =>
  API.post('/admin/assigned-deliveries-by-city', { city });
export const updateDeliveryStatus = (data) => API.put('/admin/update-delivery-status', data);
export const verifyDeliveryOTP = (data) => API.post('/admin/verify-delivery-otp', data);

// Stats
export const getDeliveryStats = () => API.get('/admin/delivery-stats');
export const getDeliveryStatsByCity = (city) => API.post('/admin/delivery-stats-by-city', { city });
