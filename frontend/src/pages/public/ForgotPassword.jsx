import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPassword, resetPassword } from '../../api/authAPI';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onForgot = async (data) => {
    setLoading(true);
    try {
      const res = await forgotPassword({ email: data.email });
      setToken(res.data.token);
      setStep(2);
      toast.success('OTP sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const onReset = async (data) => {
    setLoading(true);
    try {
      await resetPassword({ otp: data.otp, password: data.password, token });
      toast.success('Password reset successful!');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] gradient-mesh flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[10%] left-[-10%] w-96 h-96 bg-primary-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-96 h-96 bg-accent-400/20 rounded-full blur-3xl pointer-events-none" />
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full max-w-md relative z-10">
        <Card className="shadow-elevated border-border/50 bg-surface/90 backdrop-blur-xl p-8 sm:p-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Reset password</h1>
            <p className="text-base text-muted mt-2">
              {step === 1 && 'Enter your email to receive a reset OTP'}
              {step === 2 && 'Enter OTP and your new password'}
              {step === 3 && 'Your password has been reset'}
            </p>
          </div>

          {step === 1 && (
            <form onSubmit={handleSubmit(onForgot)} className="space-y-5">
              <Input label="Email" type="email" leftIcon={<Mail size={18} />} error={errors.email?.message}
                {...register('email', { required: 'Email is required' })} />
              <div className="pt-2">
                <Button type="submit" fullWidth loading={loading} size="lg" className="shadow-md text-base">Send OTP</Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit(onReset)} className="space-y-4">
              <Input label="OTP" error={errors.otp?.message}
                {...register('otp', { required: 'OTP is required' })} />
              <Input label="New Password" type="password" leftIcon={<Lock size={18} />} error={errors.password?.message}
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} />
              <div className="pt-2">
                <Button type="submit" fullWidth loading={loading} size="lg" className="shadow-md text-base">Reset Password</Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="text-center mt-6">
              <Link to="/login"><Button fullWidth size="lg" className="shadow-md text-base">Back to Login</Button></Link>
            </div>
          )}

          {step < 3 && (
            <p className="text-center text-sm text-muted mt-8">
              <Link to="/login" className="text-primary-600 font-bold hover:text-primary-700 transition-colors">Back to login</Link>
            </p>
          )}
        </Card>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
