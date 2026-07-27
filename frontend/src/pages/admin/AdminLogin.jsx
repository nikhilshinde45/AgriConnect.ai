import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminLogin } from '../../api/adminAPI';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await adminLogin(data);
      login({ ...res.data.admin, role: 'admin' }, res.data.token, 'admin');
      toast.success('Admin login successful');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Card className="shadow-elevated">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
            <p className="text-sm text-slate-500 mt-1">Sign in to manage AgriConnect</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Email" type="email" leftIcon={<Mail size={18} />} error={errors.email?.message}
              {...register('email', { required: 'Email is required' })} />
            <Input label="Password" type="password" leftIcon={<Lock size={18} />} error={errors.password?.message}
              {...register('password', { required: 'Password is required' })} />
            <Button type="submit" fullWidth loading={loading} size="lg" variant="secondary">Sign In</Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
