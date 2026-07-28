import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { getAllProducts } from '../../api/farmerAPI';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllProducts();
        const found = (res.data.products || []).find((p) => p._id === id);
        setProduct(found || null);
      } catch {
        toast.error('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Loader text="Loading product..." />;
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-foreground">Product not found</h2>
        <Link to="/products" className="text-primary-600 font-medium mt-4 inline-block hover:text-primary-700">Back to products</Link>
      </div>
    );
  }

  const handleAdd = async () => {
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.error('Please login as a customer');
      return;
    }
    await addToCart(product._id, qty, product.price);
  };

  const displayWeight = product.weight?.match(/^[0-9.]+$/) 
    ? `${product.weight} ${product.quantityUnit || 'kg'}`
    : product.weight;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/products" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary-600 font-medium mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to products
      </Link>
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-5">
          <div className="aspect-square rounded-2xl overflow-hidden bg-surface-overlay shadow-md">
            <img
              src={product.image?.url || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-7">
          <div className="flex gap-2 mb-3">
            <Badge variant="primary">{product.category}</Badge>
            <Badge>{product.city}</Badge>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">{product.name}</h1>
          <p className="text-muted mt-1 text-sm font-medium">Sold by {product.owner?.name || 'Local Farmer'}</p>
          <p className="text-3xl font-black text-primary-600 mt-6">
            {formatCurrency(product.price)}
            <span className="text-sm text-muted font-medium ml-2">/ {displayWeight}</span>
          </p>
          {product.notes && <p className="text-muted mt-4 leading-relaxed text-base">{product.notes}</p>}
          <Card className="mt-6 space-y-2.5 bg-surface-raised border-border shadow-sm p-5">
            <div className="flex justify-between text-sm"><span className="text-muted">Available</span><span className="font-semibold text-foreground">{product.quantity} {product.quantityUnit}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted">Shelf Life</span><span className="font-semibold text-foreground">{product.minlife}–{product.maxlife} days</span></div>
            {product.discount && (
              <div className="flex justify-between text-sm"><span className="text-muted">Bulk Discount</span><span className="font-bold text-emerald-600">{product.discountPercentage}% off on {product.quantityForDiscount}+</span></div>
            )}
          </Card>
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <div className="flex items-center border-2 border-border rounded-xl overflow-hidden bg-surface">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 hover:bg-surface-raised text-lg text-foreground font-medium transition-colors">−</button>
              <span className="px-4 py-2 font-bold min-w-[3rem] text-center text-foreground">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-4 py-2 hover:bg-surface-raised text-lg text-foreground font-medium transition-colors">+</button>
            </div>
            <Button onClick={handleAdd} size="lg" leftIcon={<ShoppingCart size={18} />} className="shadow-md h-[44px] px-6 text-sm">
              Add to Cart
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetails;
