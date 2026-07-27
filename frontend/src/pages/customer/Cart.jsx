import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { formatCurrency } from '../../utils/formatters';

const Cart = () => {
  const { cart, cartLoading, fetchCart, removeFromCart, addToCart, clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => { fetchCart(); }, [fetchCart]);

  if (cartLoading) return <Loader text="Loading cart..." />;

  const items = cart?.items || [];

  if (!items.length) {
    return (
      <div>
        <PageHeader title="Shopping Cart" subtitle="Review your items before checkout" />
        <EmptyState
          title="Your cart is empty"
          description="Browse our fresh products and add items to your cart."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  const updateQty = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) await removeFromCart(item.productId?._id || item.productId);
    else await addToCart(item.productId?._id || item.productId, newQty, item.price);
  };

  return (
    <div>
      <PageHeader
        title="Shopping Cart"
        subtitle={`${items.length} item${items.length > 1 ? 's' : ''} in your cart`}
        action={<Button variant="danger" size="sm" onClick={clearCart} leftIcon={<Trash2 />}>Clear Cart</Button>}
      />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <Card key={i} className="flex flex-col sm:flex-row gap-4 items-center sm:items-stretch bg-surface p-4 shadow-sm border-border">
              <img
                src={item.productId?.image?.url || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200'}
                alt=""
                className="w-24 h-24 rounded-2xl object-cover bg-surface-overlay shrink-0 border border-border"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-center text-center sm:text-left">
                <h3 className="font-bold text-foreground truncate text-lg">{item.productId?.name || 'Product'}</h3>
                <p className="text-base text-primary-600 font-black mt-1">{formatCurrency(item.price)}</p>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 sm:ml-auto">
                <div className="flex items-center gap-2 bg-surface-raised rounded-xl p-1 border border-border">
                  <button onClick={() => updateQty(item, -1)} className="p-1.5 rounded-lg hover:bg-surface text-foreground transition-colors shadow-sm"><Minus size={16} strokeWidth={2.5} /></button>
                  <span className="font-bold w-8 text-center text-foreground">{item.quantity}</span>
                  <button onClick={() => updateQty(item, 1)} className="p-1.5 rounded-lg hover:bg-surface text-foreground transition-colors shadow-sm"><Plus size={16} strokeWidth={2.5} /></button>
                </div>
                <p className="font-black text-foreground shrink-0 w-24 sm:text-right text-lg">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            </Card>
          ))}
        </div>
        <Card className="h-fit sticky top-24 bg-surface shadow-md border-border p-6">
          <h3 className="font-extrabold text-xl text-foreground mb-6">Order Summary</h3>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-base"><span className="text-muted font-medium">Subtotal</span><span className="font-bold text-foreground">{formatCurrency(cart.totalPrice)}</span></div>
            <div className="flex justify-between text-base"><span className="text-muted font-medium">Delivery</span><span className="text-emerald-600 text-sm font-bold bg-emerald-50 px-2 py-0.5 rounded-md">Calculated at checkout</span></div>
          </div>
          <div className="border-t-2 border-dashed border-border pt-6 flex justify-between items-end mb-8">
            <span className="font-extrabold text-lg text-foreground">Total</span>
            <span className="text-3xl font-black text-primary-600 tracking-tight">{formatCurrency(cart.totalPrice)}</span>
          </div>
          <Button fullWidth size="lg" onClick={() => navigate('/customer/checkout')} className="shadow-lg h-12 text-base">Proceed to Checkout</Button>
          <Link to="/products" className="block text-center text-sm text-primary-600 font-bold mt-4 hover:text-primary-700 transition-colors">Continue Shopping</Link>
        </Card>
      </div>
    </div>
  );
};

export default Cart;
