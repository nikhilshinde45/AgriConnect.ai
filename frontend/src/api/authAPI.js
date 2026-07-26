import API from './axios';

export const registerWithOtp = (data) => API.post('/users/register', data);
export const verifyOtpAndRegister = (data) => API.post('/users/verify-otp', data);
export const loginUser = (data) => API.post('/users/login', data);
export const forgotPassword = (data) => API.post('/users/forget-password', data);
export const resetPassword = (data) => API.post('/users/reset-password', data);
export const getMyProfile = () => API.get('/users/my-profile');
export const getUserProfile = (id) => API.get(`/users/profile/${id}`);
export const updateProfile = (data) => API.put('/users/update-profile', data);
export const logoutUser = () => API.post('/users/logout');
