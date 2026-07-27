import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ClipboardList, IndianRupee, ArrowRight } from 'lucide-react';
import { getAllOrders } from '../../api/customerAPI';
import { useCart } from '../../contexts/CartContext';
import StatsCard from '../../components/cards/StatsCard';
import { OrderCard } from '../../components/cards/StatsCard';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { formatCurrency } from '../../utils/formatters';

const CustomerDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cartCount, fetchCart } = useCart();

  useEffect(() => {
    fetchCart();
    const load = async () => {
      try {
        const res = await getAllOrders();
        setOrders(res.data.orders || []);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    load();
  }, [fetchCart]);

  if (loading) return <Loader text="Loading dashboard..." />;

  const totalSpent = orders.reduce((s, o) => s + (o.totalPrice || 0), 0);
  const recentOrders = orders.slice(0, 3);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back! Here's your overview."
        action={<Link to="/products"><Button>Browse Products</Button></Link>}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        <StatsCard title="Total Orders" value={orders.length} icon={ClipboardList} color="primary" index={0} />
        <StatsCard title="Cart Items" value={cartCount} icon={ShoppingBag} color="blue" index={1} />
        <StatsCard title="Total Spent" value={formatCurrency(totalSpent)} icon={IndianRupee} color="emerald" index={2} />
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Recent Orders</h2>
        <Link to="/customer/orders" className="text-sm text-primary-600 font-bold flex items-center gap-1 hover:text-primary-700 hover:gap-2 transition-all">
          View all <ArrowRight size={16} />
        </Link>
      </div>

      {recentOrders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Discover fresh produce from local farmers."
          actionLabel="Start Shopping"
          onAction={() => window.location.href = '/products'}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recentOrders.map((order) => <OrderCard key={order._id} order={order} />)}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
