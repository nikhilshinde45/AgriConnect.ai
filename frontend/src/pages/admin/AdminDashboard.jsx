import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Truck, Users, CheckCircle2 } from 'lucide-react';
import { getDeliveryStats, getUnverifiedFarmers, getUnverifiedDelivery } from '../../api/adminAPI';
import StatsCard from '../../components/cards/StatsCard';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingFarmers, setPendingFarmers] = useState(0);
  const [pendingDelivery, setPendingDelivery] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDeliveryStats(), getUnverifiedFarmers(), getUnverifiedDelivery()])
      .then(([sRes, fRes, dRes]) => {
        setStats(sRes.data.stats);
        setPendingFarmers(fRes.data.count ?? fRes.data.farmers?.length ?? 0);
        setPendingDelivery(dRes.data.count ?? dRes.data.deliveryBoys?.length ?? dRes.data.delivery?.length ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const orderStats = stats?.orders || {};

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Platform overview and management" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatsCard title="Total Orders" value={orderStats.total || 0} icon={ClipboardList} color="primary" index={0} />
        <StatsCard title="Delivered" value={orderStats.delivered || 0} icon={CheckCircle2} color="emerald" index={1} />
        <StatsCard title="Out for Delivery" value={orderStats.outForDelivery || 0} icon={Truck} color="blue" index={2} />
        <StatsCard title="Delivery Partners" value={stats?.deliveryBoys?.total || 0} icon={Users} color="amber" index={3} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          { to: '/admin/verify-farmers', title: 'Verify Farmers', desc: `${pendingFarmers} pending`, color: 'bg-amber-50 text-amber-600' },
          { to: '/admin/verify-delivery', title: 'Verify Delivery', desc: `${pendingDelivery} pending`, color: 'bg-blue-50 text-blue-600' },
          { to: '/admin/orders', title: 'Manage Orders', desc: `${orderStats.total || 0} total`, color: 'bg-primary-50 text-primary-600' },
          { to: '/admin/assign-delivery', title: 'Assign Delivery', desc: 'Assign delivery partners', color: 'bg-purple-50 text-purple-600' },
          { to: '/admin/delivery-boys', title: 'Delivery Boys', desc: `${stats?.deliveryBoys?.free || 0} available`, color: 'bg-emerald-50 text-emerald-600' },
          { to: '/admin/analytics', title: 'Analytics', desc: 'View detailed stats', color: 'bg-slate-100 text-slate-600' },
        ].map((item) => (
          <Link key={item.to} to={item.to}>
            <Card hover className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center font-bold text-lg`}>
                {item.title[0]}
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
