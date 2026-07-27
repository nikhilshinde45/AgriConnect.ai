import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAdminOrders, assignDeliveryBoy } from '../../api/adminAPI';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AssignDelivery = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders();
      const unassigned = (res.data.orders || []).filter(
        (o) => !o.deliveryBoyId && o.deliveryStatus !== 'DELIVERED' && o.deliveryStatus !== 'CANCELLED'
      );
      setOrders(unassigned);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAssign = async (orderId) => {
    setAssigning(orderId);
    try {
      await assignDeliveryBoy(orderId);
      toast.success('Delivery partner assigned! OTP sent to customer.');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Assignment failed'); }
    finally { setAssigning(null); }
  };

  const columns = [
    { key: 'id', header: 'Order ID', accessor: (r) => r._id?.slice(-8) },
    { key: 'customer', header: 'Customer', accessor: (r) => r.userId?.name || '—' },
    { key: 'address', header: 'Address', accessor: (r) => r.location?.address || '—' },
    { key: 'total', header: 'Total', render: (r) => formatCurrency(r.totalPrice) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.deliveryStatus} /> },
    { key: 'date', header: 'Date', accessor: (r) => formatDate(r.createdAt) },
    {
      key: 'action', header: 'Action', sortable: false,
      render: (r) => (
        <Button size="sm" loading={assigning === r._id} onClick={() => handleAssign(r._id)}>Assign</Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Assign Delivery" subtitle="Assign delivery partners to pending orders" />
      <DataTable columns={columns} data={orders} loading={loading} emptyTitle="No orders to assign" emptyDescription="All orders have been assigned." />
    </div>
  );
};

export default AssignDelivery;
