import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { registerWithOtp, verifyOtpAndRegister } from '../../api/authAPI';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { DASHBOARD_PATHS } from '../../utils/constants';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [otpToken, setOtpToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('customer');
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const selectedRole = watch('role', 'customer');

  const onRegister = async (data) => {
    setLoading(true);
    try {
      const payload = {
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
        role: data.role,
      };
      const res = await registerWithOtp(payload);
      setOtpToken(res.data.token);
      setRole(data.role);
      setStep(2);
      toast.success('OTP sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (data) => {
    setLoading(true);
    try {
      const res = await verifyOtpAndRegister({ otp: data.otp, token: otpToken });
      if (res.data.token) {
        login(res.data.user, res.data.token, role);
        toast.success('Account created successfully!');
        navigate(DASHBOARD_PATHS[role] || '/');
      } else {
        toast.success(res.data.message || 'Registered! Awaiting admin approval.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] gradient-mesh flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[10%] right-[-10%] w-96 h-96 bg-primary-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-accent-400/20 rounded-full blur-3xl pointer-events-none" />
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full max-w-md relative z-10">
        <Card className="shadow-elevated border-border/50 bg-surface/90 backdrop-blur-xl p-8 sm:p-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
              {step === 1 ? 'Create account' : 'Verify your email'}
            </h1>
            <p className="text-base text-muted mt-2">
              {step === 1 ? 'Join the AgriConnect community' : 'Enter the 6-digit OTP sent to your email'}
            </p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleSubmit(onRegister)} className="space-y-4">
              <Input label="Full Name" leftIcon={<User size={18} />} error={errors.name?.message}
                {...register('name', { required: 'Name is required' })} />
              <Input label="Email" type="email" leftIcon={<Mail size={18} />} error={errors.email?.message}
                {...register('email', { required: 'Email is required' })} />
              <Input label="Mobile" leftIcon={<Phone size={18} />} error={errors.mobile?.message}
                {...register('mobile', { required: 'Mobile is required' })} />
              <Input label="Password" type="password" leftIcon={<Lock size={18} />} error={errors.password?.message}
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} />
              <Select label="Register as" options={[
                { value: 'customer', label: 'Customer' },
                { value: 'farmer', label: 'Farmer' },
              ]} {...register('role')} />
              <div className="pt-2">
                <Button type="submit" fullWidth loading={loading} size="lg" className="shadow-md text-base">Continue</Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit(onVerifyOtp)} className="space-y-5">
              <Input label="OTP" placeholder="Enter 6-digit code" error={errors.otp?.message}
                {...register('otp', { required: 'OTP is required' })} />
              <div className="pt-2">
                <Button type="submit" fullWidth loading={loading} size="lg" className="shadow-md text-base">Verify & Create Account</Button>
              </div>
              <Button type="button" variant="ghost" fullWidth onClick={() => setStep(1)}>Back</Button>
            </form>
          )}

          <p className="text-center text-sm text-muted mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-bold hover:text-primary-700 transition-colors">Sign in</Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
};

export default Register;
