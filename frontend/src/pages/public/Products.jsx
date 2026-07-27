import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { getAllProducts } from '../../api/farmerAPI';
import { searchProducts } from '../../api/customerAPI';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import ProductCard from '../../components/cards/ProductCard';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import useDebounce from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setNeedsAuth(false);
      try {
        if (debouncedSearch && isAuthenticated) {
          const res = await searchProducts(debouncedSearch);
          setProducts(res.data.products || []);
        } else {
          const res = await getAllProducts();
          setProducts(res.data.products || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          setNeedsAuth(true);
          setProducts([]);
        } else {
          toast.error('Failed to load products');
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [debouncedSearch, isAuthenticated]);

  const handleAddToCart = async (product) => {
    if (!isAuthenticated || user?.role !== 'customer') {
      toast.error('Please login as a customer to add items to cart');
      return;
    }
    await addToCart(product._id, 1, product.price);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageHeader
        title="Fresh Products"
        subtitle="Browse fresh produce from verified local farmers"
      />
      <div className="mb-8 max-w-md">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          disabled={!isAuthenticated}
        />
      </div>

      {needsAuth ? (
        <EmptyState
          icon={Search}
          title="Login to browse products"
          description="Sign in to explore fresh produce from local farmers."
          actionLabel="Sign In"
          onAction={() => { window.location.href = '/login'; }}
        />
      ) : loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No products found"
          description="Try a different search term or check back later."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p, i) => (
            <ProductCard
              key={p._id}
              product={p}
              index={i}
              onAddToCart={handleAddToCart}
              showAddButton={isAuthenticated && user?.role === 'customer'}
            />
          ))}
        </div>
      )}

      {!isAuthenticated && !needsAuth && products.length > 0 && (
        <div className="mt-10 text-center">
          <p className="text-muted mb-4">Sign in to add items to your cart</p>
          <Link to="/login"><Button>Sign In</Button></Link>
        </div>
      )}
    </div>
  );
};

export default Products;
