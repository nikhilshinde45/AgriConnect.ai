import { useState, useEffect } from 'react';
import { getAllDeliveryBoys, addDeliveryBoy } from '../../api/adminAPI';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { Plus, User, Mail, Phone, MapPin, Lock } from 'lucide-react';

const DeliveryBoys = () => {
  const [boys, setBoys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', mobileNo: '', password: '', location: '' });

  const fetchBoys = () => {
    setLoading(true);
    getAllDeliveryBoys()
      .then((res) => setBoys(res.data.deliveryBoys || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBoys(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.mobileNo || !form.password || !form.location) {
      toast.error('All fields are required');
      return;
    }
    setSubmitting(true);
    try {
      await addDeliveryBoy(form);
      toast.success('Delivery partner added successfully!');
      setShowModal(false);
      setForm({ name: '', email: '', mobileNo: '', password: '', location: '' });
      fetchBoys();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add delivery partner');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Name', accessor: 'name' },
    { key: 'email', header: 'Email', accessor: 'email' },
    { key: 'mobile', header: 'Mobile', accessor: 'mobileNo' },
    { key: 'location', header: 'Location', accessor: 'location' },
    {
      key: 'status', header: 'Availability',
      render: (r) => <Badge variant={r.isAvailable ? 'success' : 'warning'}>{r.isAvailable ? 'Available' : 'Busy'}</Badge>,
    },
  ];

  return (
    <div>
      <PageHeader title="Delivery Partners" subtitle="All verified delivery partners"
        action={<Button onClick={() => setShowModal(true)} leftIcon={<Plus />}>Add Delivery Partner</Button>} />
      <DataTable columns={columns} data={boys} loading={loading} emptyTitle="No delivery partners yet" />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Delivery Partner">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" name="name" value={form.name} onChange={handleChange}
            leftIcon={<User size={18} />} placeholder="Enter full name" required />
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange}
            leftIcon={<Mail size={18} />} placeholder="Enter email address" required />
          <Input label="Mobile Number" name="mobileNo" value={form.mobileNo} onChange={handleChange}
            leftIcon={<Phone size={18} />} placeholder="Enter mobile number" required />
          <Input label="Location / City" name="location" value={form.location} onChange={handleChange}
            leftIcon={<MapPin size={18} />} placeholder="Enter city or area" required />
          <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange}
            leftIcon={<Lock size={18} />} placeholder="Set a login password" required />
          <div className="pt-2">
            <Button type="submit" fullWidth loading={submitting} size="lg">Add Delivery Partner</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DeliveryBoys;
