import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, ShieldCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { saveOrder, getLocation } from '../../api/customerAPI';
import { createRazorpayOrder, verifyPayment } from '../../api/paymentAPI';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import { formatCurrency } from '../../utils/formatters';

const Checkout = () => {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetchCart();
    getLocation().then((res) => setLocation(res.data.location || '')).catch(() => {});
  }, [fetchCart]);

  if (!cart?.items?.length) { navigate('/customer/cart'); return null; }

  const handlePlaceOrder = async () => {
    if (!location.trim()) { toast.error('Please enter delivery address'); return; }
    setPlacing(true);
    try {
      const cartItems = cart.items.map((item) => ({
        productId: item.productId?._id || item.productId,
        quantity: item.quantity,
        price: item.price,
      }));
      const orderRes = await saveOrder({ cartItems, totalPrice: cart.totalPrice, locationAddress: location });
      const orderId = orderRes.data.order._id;
      const payRes = await createRazorpayOrder(orderId);
      const { razorpayOrderId, amount, currency, keyId } = payRes.data;

      const options = {
        key: keyId, amount, currency,
        name: 'AgriConnect', description: 'Farm to Table Payment',
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            });
            toast.success('Payment successful!');
            navigate('/customer/order-success', { state: { orderId } });
          } catch { toast.error('Payment verification failed'); }
        },
        prefill: { name: user?.name, email: user?.email, contact: user?.mobileNo },
        theme: { color: '#059669' },
        modal: { ondismiss: () => { toast('Payment cancelled', { icon: '⚠️' }); navigate('/customer/orders'); } },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  return (
    <div>
      <PageHeader title="Checkout" subtitle="Complete your order" />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-border bg-surface p-6">
            <h2 className="font-extrabold text-foreground mb-6 flex items-center gap-2 text-xl">
              <MapPin className="text-primary-600" size={24} /> Delivery Address
            </h2>
            <Input value={location} onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter full delivery address" helperText="Provide a complete address for accurate delivery." />
          </Card>
          <Card className="shadow-sm border-border bg-surface p-6">
            <h2 className="font-extrabold text-foreground mb-6 flex items-center gap-2 text-xl">
              <CreditCard className="text-blue-600" size={24} /> Payment Method
            </h2>
            <div className="p-4 rounded-xl border-2 border-primary-200 bg-primary-50/50 font-bold text-primary-800 text-base flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                <ShieldCheck size={18} />
              </div>
              Razorpay (Cards, UPI, NetBanking)
            </div>
          </Card>
        </div>
        <Card className="h-fit sticky top-24 bg-surface shadow-md border-border p-6">
          <h3 className="font-extrabold text-xl mb-6 text-foreground">Order Summary</h3>
          {cart.items.map((item, i) => (
            <div key={i} className="flex justify-between text-base mb-3 items-center">
              <span className="text-muted font-medium truncate pr-4">{item.quantity}x {item.productId?.name}</span>
              <span className="font-bold text-foreground shrink-0">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="border-t-2 border-dashed border-border pt-6 mt-6 flex justify-between items-end">
            <span className="font-extrabold text-lg text-foreground">Total</span>
            <span className="text-3xl font-black text-primary-600 tracking-tight">{formatCurrency(cart.totalPrice)}</span>
          </div>
          <Button onClick={handlePlaceOrder} loading={placing} fullWidth size="lg" className="mt-8 shadow-lg h-12 text-base"
            rightIcon={<ArrowRight />}>Pay Securely</Button>
          <p className="text-sm text-center text-muted mt-4 flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="text-emerald-500" size={16} /> Secure checkout via Razorpay
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Checkout;
