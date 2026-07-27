import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAdminOrders, updateDeliveryStatus } from '../../api/adminAPI';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import Select from '../../components/ui/Select';
import PageHeader from '../../components/ui/PageHeader';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DELIVERY_STATUSES } from '../../utils/constants';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders();
      setOrders(res.data.orders || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await updateDeliveryStatus({ orderId, status });
      toast.success('Status updated');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setUpdating(null); }
  };

  const columns = [
    { key: 'id', header: 'Order ID', accessor: (r) => r._id?.slice(-8) },
    { key: 'customer', header: 'Customer', accessor: (r) => r.userId?.name || '—' },
    { key: 'total', header: 'Total', render: (r) => formatCurrency(r.totalPrice) },
    { key: 'delivery', header: 'Delivery', render: (r) => <StatusBadge status={r.deliveryStatus} /> },
    { key: 'payment', header: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
    { key: 'date', header: 'Date', accessor: (r) => formatDate(r.createdAt) },
    {
      key: 'action', header: 'Update Status', sortable: false,
      render: (r) => (
        <Select
          value={r.deliveryStatus}
          onChange={(e) => handleStatusChange(r._id, e.target.value)}
          disabled={updating === r._id}
          options={DELIVERY_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, ' ') }))}
          className="!py-1.5 !text-xs min-w-[140px]"
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="All Orders" subtitle="Manage and track all platform orders" />
      <DataTable columns={columns} data={orders} loading={loading} searchPlaceholder="Search orders..." />
    </div>
  );
};

export default AdminOrders;
