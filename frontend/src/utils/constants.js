export const ROLES = {
  CUSTOMER: 'customer',
  FARMER: 'farmer',
  DELIVERY: 'delivery boy',
  ADMIN: 'admin',
};

export const DELIVERY_STATUSES = [
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const PAYMENT_STATUSES = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'];

export const PRODUCT_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains',
  'Dairy',
  'Herbs',
  'Organic',
  'Other',
];

export const DASHBOARD_PATHS = {
  customer: '/customer/dashboard',
  farmer: '/farmer/dashboard',
  'delivery boy': '/delivery/dashboard',
  admin: '/admin/dashboard',
};
