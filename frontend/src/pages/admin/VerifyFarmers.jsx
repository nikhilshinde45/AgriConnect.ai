import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getUnverifiedFarmers, verifyFarmer } from '../../api/adminAPI';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { formatDate } from '../../utils/formatters';

const VerifyFarmers = () => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getUnverifiedFarmers();
      setFarmers(res.data.farmers || []);
    } catch { toast.error('Failed to load farmers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleVerify = async (userId) => {
    setVerifying(userId);
    try {
      await verifyFarmer(userId);
      toast.success('Farmer verified successfully');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Verification failed'); }
    finally { setVerifying(null); }
  };

  const columns = [
    { key: 'name', header: 'Name', accessor: 'name' },
    { key: 'email', header: 'Email', accessor: 'email' },
    { key: 'mobile', header: 'Mobile', accessor: 'mobileNo' },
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
      <PageHeader title="Verify Farmers" subtitle="Review and approve farmer registrations" />
      <DataTable columns={columns} data={farmers} loading={loading} emptyTitle="No pending farmers" emptyDescription="All farmers have been verified." />
    </div>
  );
};

export default VerifyFarmers;
