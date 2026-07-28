import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, ShieldCheck, ArrowRight, Truck, Calculator } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { saveOrder, getLocation, calculateDelivery } from '../../api/customerAPI';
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
  
  // Delivery Calculation States
  const [deliveryFee, setDeliveryFee] = useState(null);
  const [distanceInfo, setDistanceInfo] = useState(null);
  const [calculatingDelivery, setCalculatingDelivery] = useState(false);

  useEffect(() => {
    fetchCart();
    getLocation().then((res) => setLocation(res.data.location || '')).catch(() => {});
  }, [fetchCart]);

  if (!cart?.items?.length) { navigate('/customer/cart'); return null; }

  const handleCalculateDelivery = async () => {
    if (!location.trim()) {
      toast.error('Please enter delivery address to calculate shipping');
      return;
    }
    setCalculatingDelivery(true);
    setDeliveryFee(null);
    setDistanceInfo(null);
    try {
      const res = await calculateDelivery({ locationAddress: location });
      setDeliveryFee(res.data.deliveryFee);
      setDistanceInfo({
        distance: res.data.distanceInKm,
        duration: res.data.durationInMinutes
      });
      toast.success('Delivery fee calculated successfully');
    } catch (err) {
      toast.error('Failed to calculate delivery fee. Check your address.');
    } finally {
      setCalculatingDelivery(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!location.trim()) { toast.error('Please enter delivery address'); return; }
    if (deliveryFee === null) { toast.error('Please calculate delivery fee first'); return; }
    
    setPlacing(true);
    try {
      const cartItems = cart.items.map((item) => ({
        productId: item.productId?._id || item.productId,
        quantity: item.quantity,
        price: item.price,
      }));
      // The backend saveOrder expects locationAddress and subTotal. Delivery is re-calculated in the backend for security.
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
          {/* Delivery Address Section */}
          <Card className="shadow-sm border-border bg-surface p-6">
            <h2 className="font-extrabold text-foreground mb-6 flex items-center gap-2 text-xl">
              <MapPin className="text-primary-600" size={24} /> Delivery Address
            </h2>
            <div className="flex gap-4 items-start">
              <div className="flex-1">
                <Input 
                  value={location} 
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (deliveryFee !== null) setDeliveryFee(null); // Reset fee if address changes
                  }}
                  placeholder="Enter full delivery address" 
                  helperText="Provide a complete address for accurate delivery calculation." 
                />
              </div>
              <Button 
                onClick={handleCalculateDelivery} 
                loading={calculatingDelivery}
                className="mt-1 flex-shrink-0"
                variant={deliveryFee !== null ? 'outline' : 'primary'}
                leftIcon={<Calculator size={18} />}
              >
                {deliveryFee !== null ? 'Recalculate' : 'Calculate Fee'}
              </Button>
            </div>
            {distanceInfo && (
              <div className="mt-4 flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 p-3 rounded-lg border border-emerald-100 dark:border-emerald-500/20">
                <Truck size={16} /> 
                <span className="font-medium">Delivery Distance: {distanceInfo.distance.toFixed(1)} km</span>
                <span className="text-muted">• Est. Time: {Math.round(distanceInfo.duration)} mins</span>
              </div>
            )}
          </Card>

          {/* Payment Method Section */}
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

        {/* Order Summary Section */}
        <Card className="h-fit sticky top-24 bg-surface shadow-md border-border p-6">
          <h3 className="font-extrabold text-xl mb-6 text-foreground">Order Summary</h3>
          <div className="space-y-3 mb-6">
            {cart.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm items-center">
                <span className="text-muted font-medium truncate pr-4">{item.quantity}x {item.productId?.name}</span>
                <span className="font-bold text-foreground shrink-0">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-dashed border-border pt-4 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted font-medium">Subtotal</span>
              <span className="font-bold text-foreground">{formatCurrency(cart.totalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted font-medium">Delivery Charges</span>
              <span className="font-bold text-foreground">
                {deliveryFee === null ? (
                  <span className="text-orange-500 text-xs italic">Requires Address</span>
                ) : deliveryFee === 0 ? (
                  <span className="text-emerald-500">FREE</span>
                ) : (
                  formatCurrency(deliveryFee)
                )}
              </span>
            </div>
          </div>

          <div className="border-t-2 border-solid border-border pt-4 mt-4 flex justify-between items-end">
            <span className="font-extrabold text-lg text-foreground">Total</span>
            <span className="text-3xl font-black text-primary-600 tracking-tight">
              {formatCurrency(cart.totalPrice + (deliveryFee || 0))}
            </span>
          </div>

          <Button 
            onClick={handlePlaceOrder} 
            loading={placing} 
            fullWidth 
            size="lg" 
            className="mt-8 shadow-lg h-12 text-base"
            disabled={deliveryFee === null}
            rightIcon={<ArrowRight />}
          >
            Pay Securely
          </Button>
          <p className="text-sm text-center text-muted mt-4 flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="text-emerald-500" size={16} /> Secure checkout via Razorpay
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Checkout;
