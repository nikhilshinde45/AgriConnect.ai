import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ClipboardList, IndianRupee } from 'lucide-react';
import { getMyProducts, getFarmerOrders } from '../../api/farmerAPI';
import StatsCard from '../../components/cards/StatsCard';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { formatCurrency } from '../../utils/formatters';

const FarmerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyProducts(), getFarmerOrders()])
      .then(([pRes, oRes]) => {
        setProducts(pRes.data.products || []);
        setOrders(oRes.data.orders || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const revenue = orders.reduce((s, o) => s + (o.totalPrice || 0), 0);

  return (
    <div>
      <PageHeader title="Farmer Dashboard" subtitle="Manage your farm products and orders"
        action={<Link to="/farmer/add-product"><Button>Add Product</Button></Link>} />
      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        <StatsCard title="My Products" value={products.length} icon={Package} color="primary" index={0} />
        <StatsCard title="Orders" value={orders.length} icon={ClipboardList} color="blue" index={1} />
        <StatsCard title="Revenue" value={formatCurrency(revenue)} icon={IndianRupee} color="emerald" index={2} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/farmer/my-products" className="p-6 bg-surface rounded-2xl border border-border shadow-sm hover:shadow-md hover:bg-surface-raised transition-all">
          <h3 className="font-extrabold text-foreground text-lg">Manage Products</h3>
          <p className="text-sm text-muted mt-1">View, edit, and delete your listings</p>
        </Link>
        <Link to="/farmer/orders" className="p-6 bg-surface rounded-2xl border border-border shadow-sm hover:shadow-md hover:bg-surface-raised transition-all">
          <h3 className="font-extrabold text-foreground text-lg">View Orders</h3>
          <p className="text-sm text-muted mt-1">Track customer orders for your products</p>
        </Link>
        <Link to="/farmer/ml-predictions" className="sm:col-span-2 p-6 bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-2xl shadow-sm hover:shadow-md hover:bg-primary/5 transition-all">
          <div className="flex items-center gap-3">
            <h3 className="font-extrabold text-primary text-lg">AI Market Insights</h3>
            <span className="px-2 py-0.5 bg-primary text-primary-foreground text-xs font-bold rounded-full">NEW</span>
          </div>
          <p className="text-sm text-muted mt-1">Predict optimal pricing and market demand for your crops using advanced machine learning.</p>
        </Link>
      </div>
    </div>
  );
};

export default FarmerDashboard;
