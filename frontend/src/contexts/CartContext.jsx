import { createContext, useContext, useState, useCallback } from 'react';
import { getCart as fetchCartAPI, addToCart as addCartAPI, clearCart as clearCartAPI } from '../api/customerAPI';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const res = await fetchCartAPI();
      setCart(res.data.cart || { items: [], totalPrice: 0 });
    } catch {
      // Cart might not exist yet
    } finally {
      setCartLoading(false);
    }
  }, []);

  const addToCart = async (productId, quantity, price) => {
    try {
      const res = await addCartAPI({ productId, quantity, price });
      setCart(res.data.cart);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await addCartAPI({ productId, remove: true });
      setCart(res.data.cart);
      toast.success('Removed from cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await clearCartAPI();
      setCart({ items: [], totalPrice: 0 });
      toast.success('Cart cleared');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to clear cart');
    }
  };

  const cartCount = cart?.items?.length || 0;

  return (
    <CartContext.Provider
      value={{ cart, cartLoading, cartCount, fetchCart, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
