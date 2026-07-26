import { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, LogOut, ChevronLeft, ChevronRight,
  BarChart3, ShoppingCart, ShoppingBag, Package, User,
  Wheat, Plus, CheckCircle2, Truck, Users, MapPin
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../ui/Avatar';

const roleNav = {
  customer: [
    { to: '/customer/dashboard', label: 'Overview', icon: BarChart3 },
    { to: '/products', label: 'Browse Products', icon: ShoppingCart },
    { to: '/customer/cart', label: 'Cart', icon: ShoppingBag },
    { to: '/customer/orders', label: 'Orders', icon: Package },
    { to: '/customer/profile', label: 'Profile', icon: User },
  ],
  farmer: [
    { to: '/farmer/dashboard', label: 'Overview', icon: BarChart3 },
    { to: '/farmer/my-products', label: 'My Products', icon: Wheat },
    { to: '/farmer/add-product', label: 'Add Product', icon: Plus },
    { to: '/farmer/orders', label: 'Orders', icon: Package },
    { to: '/farmer/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Overview', icon: BarChart3 },
    { to: '/admin/verify-farmers', label: 'Verify Farmers', icon: CheckCircle2 },
    { to: '/admin/verify-delivery', label: 'Verify Delivery', icon: Truck },
    { to: '/admin/orders', label: 'Orders', icon: Package },
    { to: '/admin/delivery-boys', label: 'Delivery Boys', icon: Users },
    { to: '/admin/assign-delivery', label: 'Assign Delivery', icon: MapPin },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ],
  'delivery boy': [
    { to: '/delivery/dashboard', label: 'Overview', icon: BarChart3 },
    { to: '/delivery/orders', label: 'Assigned Orders', icon: Package },
    { to: '/delivery/profile', label: 'Profile', icon: User },
  ],
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const links = roleNav[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-primary-50 text-primary-700 shadow-sm'
        : 'text-muted hover:bg-primary-50/50 hover:text-primary-600 hover:translate-x-1'
    }`;

  return (
    <div className="h-screen bg-surface-overlay flex overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-surface border-r border-border transition-all duration-300 whitespace-nowrap ${
          collapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-64 opacity-100'
        }`}
      >
        <div className="relative flex items-center justify-between h-16 px-4 border-b border-border bg-surface shrink-0">
          <Link to="/" className="flex items-center gap-2 group w-fit ml-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <span className="text-white font-bold text-xs tracking-tighter">AC</span>
            </div>
            <span className="text-xl font-black text-foreground tracking-tight group-hover:text-primary-600 transition-colors">AgriConnect</span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} title={link.label}>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-danger-600 hover:bg-danger-50 hover:-translate-y-0.5 transition-all hover:shadow-sm"
          >
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="fixed inset-y-0 left-0 w-72 bg-surface z-50 lg:hidden flex flex-col shadow-elevated"
            >
              <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
                <Link to="/" className="flex items-center gap-2 group w-fit" onClick={() => setSidebarOpen(false)}>
                  <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <span className="text-white font-bold text-[10px] tracking-tighter">AC</span>
                  </div>
                  <span className="font-bold text-foreground group-hover:text-primary-600 transition-colors">AgriConnect</span>
                </Link>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-surface-raised text-muted">
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-muted hover:bg-primary-50/50 hover:text-primary-600 hover:translate-x-1'}`}
                  >
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute top-1/2 -left-3.5 -translate-y-1/2 p-1.5 bg-surface border border-border rounded-full text-muted hover:text-primary-600 hover:shadow-md transition-all z-40"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <header className="sticky top-0 z-30 h-16 bg-surface/80 backdrop-blur-md border-b border-border flex items-center px-4 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl hover:bg-surface-raised text-muted mr-4"
          >
            <Menu size={22} />
          </button>

          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'}`}>Home</NavLink>
            <NavLink to="/products" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'}`}>Products</NavLink>
            <NavLink to="/about" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'}`}>About</NavLink>
            <NavLink to="/contact" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'}`}>Contact</NavLink>
          </div>

          <div className="flex items-center gap-5 ml-auto">
            {user?.role === 'customer' && (
              <Link to="/customer/cart" className="text-muted hover:text-primary-600 transition-colors p-1" title="View Cart">
                <ShoppingCart size={20} />
              </Link>
            )}
            <div className="relative">
              <button 
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-3 border-l border-border pl-5 hover:opacity-80 transition-opacity"
              >
                <Avatar name={user?.name || user?.email} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-foreground">{user?.name}</p>
                  <p className="text-xs text-muted capitalize">{user?.role}</p>
                </div>
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute right-0 mt-2 w-48 bg-surface rounded-xl border border-border shadow-elevated py-2 z-50"
                  >
                    <Link
                      to={`/${user?.role || 'customer'}/profile`}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-surface-raised transition-colors"
                    >
                      <User size={16} /> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-2 text-sm text-danger-600 hover:bg-danger-50 transition-colors"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
