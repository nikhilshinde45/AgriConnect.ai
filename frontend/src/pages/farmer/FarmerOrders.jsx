import { useState, useEffect } from 'react';
import { getFarmerOrders } from '../../api/farmerAPI';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import PageHeader from '../../components/ui/PageHeader';
import { formatCurrency, formatDate } from '../../utils/formatters';

const FarmerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFarmerOrders()
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'orderId', header: 'Order ID', accessor: (r) => r.orderId?.slice(-8) || '—' },
    { key: 'consumer', header: 'Customer', accessor: (r) => r.consumer?.name || '—' },
    { key: 'items', header: 'Items', accessor: (r) => r.cartItems?.length || 0 },
    { key: 'total', header: 'Total', render: (r) => formatCurrency(r.totalPrice) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.orderStatus} /> },
    { key: 'date', header: 'Date', accessor: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div>
      <PageHeader title="Orders" subtitle="Orders containing your products" />
      <DataTable columns={columns} data={orders} loading={loading} searchPlaceholder="Search orders..." />
    </div>
  );
};

export default FarmerOrders;
