import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const OrderSuccess = () => {
  const { state } = useLocation();
  return (
    <div className="max-w-lg mx-auto py-16 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={48} />
        </div>
      </motion.div>
      <h1 className="text-2xl font-bold text-slate-900">Order Placed Successfully!</h1>
      <p className="text-slate-500 mt-2">Your payment has been confirmed and your order is being processed.</p>
      {state?.orderId && (
        <Card className="mt-6 text-sm">
          <span className="text-slate-500">Order ID: </span>
          <span className="font-mono font-semibold">{state.orderId}</span>
        </Card>
      )}
      <div className="flex gap-3 justify-center mt-8">
        <Link to="/customer/orders"><Button variant="outline">View Orders</Button></Link>
        <Link to="/products"><Button>Continue Shopping</Button></Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
