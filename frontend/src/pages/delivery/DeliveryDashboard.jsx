import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Truck, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getAssignedDeliveries } from '../../api/adminAPI';
import StatsCard from '../../components/cards/StatsCard';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import StatusBadge from '../../components/ui/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;
    getAssignedDeliveries(user._id)
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader text="Loading dashboard..." />;

  const orders = data?.assignedOrders || [];
  const delivered = orders.filter((o) => o.deliveryStatus === 'DELIVERED').length;
  const active = orders.filter((o) => o.deliveryStatus === 'OUT_FOR_DELIVERY').length;
  const pending = orders.filter((o) => ['PROCESSING', 'SHIPPED'].includes(o.deliveryStatus)).length;

  const recentOrders = orders.slice(0, 5);

  return (
    <div>
      <PageHeader title="Delivery Dashboard" subtitle={`Welcome back, ${user?.name || 'Partner'}!`}
        action={<Link to="/delivery/orders"><Button>View All Orders</Button></Link>} />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatsCard title="Total Assigned" value={orders.length} icon={ClipboardList} color="primary" index={0} />
        <StatsCard title="Active Deliveries" value={active} icon={Truck} color="blue" index={1} />
        <StatsCard title="Pending" value={pending} icon={Clock} color="amber" index={2} />
        <StatsCard title="Completed" value={delivered} icon={CheckCircle2} color="emerald" index={3} />
      </div>

      <div className="p-6 bg-white rounded-2xl border border-slate-100 mb-6">
        <p className="text-sm text-slate-500">
          Status: <span className={`font-semibold ${data?.deliveryBoy?.isAvailable ? 'text-emerald-600' : 'text-amber-600'}`}>
            {data?.deliveryBoy?.isAvailable ? 'Available' : 'On Delivery'}
          </span>
        </p>
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-900">Recent Orders</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {recentOrders.map((order) => (
              <div key={order._id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-xs text-slate-400">#{order._id?.slice(-8)}</span>
                    <StatusBadge status={order.deliveryStatus} />
                  </div>
                  <p className="text-sm text-slate-600 truncate">{order.userId?.name || 'Customer'} • {order.location?.address || '—'}</p>
                </div>
                <div className="text-right ml-4">
                  <p className="font-semibold text-slate-800">{formatCurrency(order.totalPrice)}</p>
                  <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryDashboard;
