import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllOrders } from '../../api/customerAPI';
import { OrderCard } from '../../components/cards/StatsCard';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { ClipboardList } from 'lucide-react';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllOrders()
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading orders..." />;

  return (
    <div>
      <PageHeader title="Order History" subtitle="Track all your past and current orders" />
      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders yet" description="Your order history will appear here."
          actionLabel="Start Shopping" onAction={() => window.location.href = '/products'} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} actions={
              <div className="flex gap-2">
                {order.paymentStatus === 'PENDING' && (
                  <Link to="/customer/checkout"><Button size="sm" variant="outline">Pay Now</Button></Link>
                )}
                {order.paymentStatus === 'COMPLETED' && (
                  <Link to="/customer/order-success" state={{ orderId: order._id }}>
                    <Button size="sm" variant="outline">View Receipt</Button>
                  </Link>
                )}
              </div>
            } />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
