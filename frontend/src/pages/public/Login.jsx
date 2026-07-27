import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser } from '../../api/authAPI';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { DASHBOARD_PATHS } from '../../utils/constants';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { role: 'customer' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginUser(data);
      const { user, token } = res.data;
      login(user, token, data.role);
      toast.success('Welcome back!');
      navigate(DASHBOARD_PATHS[data.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] gradient-mesh flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-accent-400/20 rounded-full blur-3xl pointer-events-none" />
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full max-w-md relative z-10">
        <Card className="shadow-elevated border-border/50 bg-surface/90 backdrop-blur-xl p-8 sm:p-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Welcome back</h1>
            <p className="text-base text-muted mt-2">Sign in to your AgriConnect account</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email"
              type="email"
              leftIcon={<Mail size={18} />}
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
            <Input
              label="Password"
              type="password"
              leftIcon={<Lock size={18} />}
              error={errors.password?.message}
              {...register('password', { required: 'Password is required' })}
            />
            <Select
              label="Login as"
              options={[
                { value: 'customer', label: 'Customer' },
                { value: 'farmer', label: 'Farmer' },
                { value: 'delivery boy', label: 'Delivery Partner' },
              ]}
              error={errors.role?.message}
              {...register('role', { required: 'Select a role' })}
            />
            <div className="flex justify-end mt-2">
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="pt-2">
              <Button type="submit" fullWidth loading={loading} size="lg" className="shadow-md text-base">Sign In</Button>
            </div>
          </form>
          <p className="text-center text-sm text-muted mt-8">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-primary-600 font-bold hover:text-primary-700 transition-colors">Create one now</Link>
          </p>
          <div className="mt-8 pt-6 border-t border-border flex justify-center">
            <Link to="/admin/login" className="text-xs font-medium text-muted hover:text-foreground transition-colors px-4 py-2 rounded-lg hover:bg-surface-raised">
              Admin login
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;
