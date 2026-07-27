import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Loader from '../components/ui/Loader';
import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import RoleRoute from './RoleRoute';

const Home = lazy(() => import('../pages/public/Home'));
const About = lazy(() => import('../pages/public/About'));
const Contact = lazy(() => import('../pages/public/Contact'));
const Login = lazy(() => import('../pages/public/Login'));
const Register = lazy(() => import('../pages/public/Register'));
const ForgotPassword = lazy(() => import('../pages/public/ForgotPassword'));
const Products = lazy(() => import('../pages/public/Products'));
const ProductDetails = lazy(() => import('../pages/public/ProductDetails'));
const NotFound = lazy(() => import('../pages/public/NotFound'));
const Unauthorized = lazy(() => import('../pages/public/Unauthorized'));

const AdminLogin = lazy(() => import('../pages/admin/AdminLogin'));

const CustomerDashboard = lazy(() => import('../pages/customer/CustomerDashboard'));
const Cart = lazy(() => import('../pages/customer/Cart'));
const Checkout = lazy(() => import('../pages/customer/Checkout'));
const OrderSuccess = lazy(() => import('../pages/customer/OrderSuccess'));
const OrderHistory = lazy(() => import('../pages/customer/OrderHistory'));
const Profile = lazy(() => import('../pages/customer/Profile'));

const FarmerDashboard = lazy(() => import('../pages/farmer/FarmerDashboard'));
const AddProduct = lazy(() => import('../pages/farmer/AddProduct'));
const MyProducts = lazy(() => import('../pages/farmer/MyProducts'));
const FarmerOrders = lazy(() => import('../pages/farmer/FarmerOrders'));
const FarmerProfile = lazy(() => import('../pages/farmer/FarmerProfile'));
const MLPredictions = lazy(() => import('../pages/farmer/MLPredictions'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const VerifyFarmers = lazy(() => import('../pages/admin/VerifyFarmers'));
const VerifyDeliveryBoys = lazy(() => import('../pages/admin/VerifyDeliveryBoys'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders'));
const DeliveryBoys = lazy(() => import('../pages/admin/DeliveryBoys'));
const AssignDelivery = lazy(() => import('../pages/admin/AssignDelivery'));
const Analytics = lazy(() => import('../pages/admin/Analytics'));

const DeliveryDashboard = lazy(() => import('../pages/delivery/DeliveryDashboard'));
const AssignedOrders = lazy(() => import('../pages/delivery/AssignedOrders'));
const DeliveryProfile = lazy(() => import('../pages/delivery/DeliveryProfile'));

const PageLoader = () => <Loader fullScreen text="Loading page..." />;

const AppRouter = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RoleRoute roles={['customer']}><DashboardLayout /></RoleRoute>}>
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/cart" element={<Cart />} />
        <Route path="/customer/checkout" element={<Checkout />} />
        <Route path="/customer/order-success" element={<OrderSuccess />} />
        <Route path="/customer/orders" element={<OrderHistory />} />
        <Route path="/customer/profile" element={<Profile />} />
      </Route>

      <Route element={<RoleRoute roles={['farmer']}><DashboardLayout /></RoleRoute>}>
        <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
        <Route path="/farmer/add-product" element={<AddProduct />} />
        <Route path="/farmer/my-products" element={<MyProducts />} />
        <Route path="/farmer/orders" element={<FarmerOrders />} />
        <Route path="/farmer/profile" element={<FarmerProfile />} />
        <Route path="/farmer/ml-predictions" element={<MLPredictions />} />
      </Route>

      <Route element={<RoleRoute roles={['admin']}><DashboardLayout /></RoleRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/verify-farmers" element={<VerifyFarmers />} />
        <Route path="/admin/verify-delivery" element={<VerifyDeliveryBoys />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/delivery-boys" element={<DeliveryBoys />} />
        <Route path="/admin/assign-delivery" element={<AssignDelivery />} />
        <Route path="/admin/analytics" element={<Analytics />} />
      </Route>

      <Route element={<RoleRoute roles={['delivery boy']}><DashboardLayout /></RoleRoute>}>
        <Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
        <Route path="/delivery/orders" element={<AssignedOrders />} />
        <Route path="/delivery/profile" element={<DeliveryProfile />} />
      </Route>

    </Routes>
  </Suspense>
);

export default AppRouter;
