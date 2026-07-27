import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getUnverifiedDelivery, verifyDelivery } from '../../api/adminAPI';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { formatDate } from '../../utils/formatters';

const VerifyDeliveryBoys = () => {
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getUnverifiedDelivery();
      setDeliveryBoys(res.data.deliveryBoys || res.data.delivery || []);
    } catch { toast.error('Failed to load delivery partners'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleVerify = async (userId) => {
    setVerifying(userId);
    try {
      await verifyDelivery(userId);
      toast.success('Delivery partner verified');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Verification failed'); }
    finally { setVerifying(null); }
  };

  const columns = [
    { key: 'name', header: 'Name', accessor: 'name' },
    { key: 'email', header: 'Email', accessor: 'email' },
    { key: 'mobile', header: 'Mobile', accessor: 'mobileNo' },
    { key: 'location', header: 'Location', accessor: 'location' },
    { key: 'date', header: 'Registered', accessor: (r) => formatDate(r.createdAt) },
    {
      key: 'action', header: 'Action', sortable: false,
      render: (r) => (
        <Button size="sm" loading={verifying === r._id} onClick={() => handleVerify(r._id)}>Verify</Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Verify Delivery Partners" subtitle="Review and approve delivery partner registrations" />
      <DataTable columns={columns} data={deliveryBoys} loading={loading} emptyTitle="No pending delivery partners" />
    </div>
  );
};

export default VerifyDeliveryBoys;
