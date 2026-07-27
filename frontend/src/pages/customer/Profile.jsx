import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { updateProfile } from '../../api/authAPI';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import PageHeader from '../../components/ui/PageHeader';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user?.name || '', mobile: user?.mobileNo || '', location: user?.location || '' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await updateProfile(data);
      setUser(res.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Profile" subtitle="Manage your account information" />
      <Card className="mb-6 flex items-center gap-4">
        <Avatar name={user?.name} size="xl" />
        <div>
          <h2 className="text-2xl font-bold text-foreground">{user?.name}</h2>
          <p className="text-sm text-muted">{user?.email}</p>
          <p className="text-xs text-primary-600 font-bold capitalize mt-1 tracking-wide">{user?.role}</p>
        </div>
      </Card>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input label="Full Name" leftIcon={<User size={18} />} error={errors.name?.message}
            {...register('name', { required: 'Name is required' })} />
          <Input label="Mobile" leftIcon={<Phone size={18} />} error={errors.mobile?.message}
            {...register('mobile', { required: 'Mobile is required', pattern: { value: /^\d{10}$/, message: '10 digits required' } })} />
          <Input label="Location" leftIcon={<MapPin size={18} />}
            {...register('location')} />
          <Button type="submit" loading={loading}>Save Changes</Button>
        </form>
      </Card>
    </div>
  );
};

export default Profile;
