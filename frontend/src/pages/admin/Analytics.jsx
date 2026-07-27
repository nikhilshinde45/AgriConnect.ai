import { useState, useEffect } from 'react';
import { ClipboardList, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { getDeliveryStats } from '../../api/adminAPI';
import StatsCard from '../../components/cards/StatsCard';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDeliveryStats()
      .then((res) => setStats(res.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading analytics..." />;

  const orders = stats?.orders || {};
  const boys = stats?.deliveryBoys || {};

  const orderBreakdown = [
    { label: 'Processing', value: orders.processing || 0, color: 'bg-amber-500' },
    { label: 'Shipped', value: orders.shipped || 0, color: 'bg-blue-500' },
    { label: 'Out for Delivery', value: orders.outForDelivery || 0, color: 'bg-purple-500' },
    { label: 'Delivered', value: orders.delivered || 0, color: 'bg-emerald-500' },
    { label: 'Cancelled', value: orders.cancelled || 0, color: 'bg-red-500' },
  ];

  const total = orders.total || 1;

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Platform performance overview" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatsCard title="Total Orders" value={orders.total || 0} icon={ClipboardList} color="primary" index={0} />
        <StatsCard title="Delivered" value={orders.delivered || 0} icon={CheckCircle2} color="emerald" index={1} />
        <StatsCard title="In Transit" value={(orders.shipped || 0) + (orders.outForDelivery || 0)} icon={Truck} color="blue" index={2} />
        <StatsCard title="Cancelled" value={orders.cancelled || 0} icon={XCircle} color="red" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-bold text-slate-900 mb-6">Order Status Breakdown</h3>
          <div className="space-y-4">
            {orderBreakdown.map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold">{item.value}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full transition-all duration-500`}
                    style={{ width: `${(item.value / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-slate-900 mb-6">Delivery Partners</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-slate-50 rounded-xl">
              <p className="text-2xl font-bold text-slate-900">{boys.total || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Total</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl">
              <p className="text-2xl font-bold text-emerald-600">{boys.free || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Available</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl">
              <p className="text-2xl font-bold text-amber-600">{boys.busy || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Busy</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
